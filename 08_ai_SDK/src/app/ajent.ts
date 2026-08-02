import OpenAI from "openai";
import { HARNESS_PROMPT } from "./config.js";

export interface IMessage {
  role: "user" | "assistant" | "tool";
  content: string;
  tool_calls?: any[];
  tool_call_id?: string;
}

export interface ITool {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, { type: string; description?: string }>;
    required?: string[];
  };
  executer: (input: string) => Promise<string>;
}

export type Interceptor = (message: IMessage) => void;

export interface AgentConfig {
  apiKey: string;
  model: string;
  baseURL?: string;
}

export type AgentEvent =
  | { type: "token"; content: string }
  | { type: "step"; message: IMessage }
  | { type: "tool_call"; functionName: string; input: string }
  | { type: "tool_result"; functionName: string; result: string }
  | { type: "error"; error: string }
  | { type: "done"; history: IMessage[] };

type LLMCallResult =
  | { ok: true; content: string | null; toolCalls: any[] | null }
  | { ok: false; error: string };

export interface RunOptions {
  stream?: boolean;
}

export class AgentBuilder {
  public instructions: string | undefined;
  public toolList: ITool[] = [];
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    if (!config.apiKey) {
      throw new Error("apiKey is required to create an Agent.");
    }
    this.config = config;
  }

  public setInstructions(instructions: string) {
    this.instructions = instructions;
    return this;
  }

  public tool(t: ITool) {
    this.toolList.push(t);
    return this;
  }

  public build() {
    return new Agent(this, this.config);
  }
}

export class Agent {
  private instructions: string;
  private messageHistory: IMessage[];
  private toolMap: Map<string, ITool>;
  private openai: OpenAI;
  private model: string;
  private MAX_LOOP = 20;
  private interceptors: Interceptor[];

  constructor(builder: AgentBuilder, config: AgentConfig) {
    this.toolMap = new Map();
    this.openai = new OpenAI({ apiKey: config.apiKey, baseURL: config.baseURL });
    this.model = config.model;

    for (const t of builder.toolList) {
      this.toolMap.set(t.name, t);
    }

    this.messageHistory = [];
    this.interceptors = [];

    this.instructions = `
            ${HARNESS_PROMPT}\n\n
            System Prompt: ${builder.instructions}
        `;
  }

  public attachInterceptors(interceptor: Interceptor) {
    this.interceptors.push(interceptor);
  }

  private notifyInterceptors(message: IMessage) {
    for (const interceptor of this.interceptors) {
      try {
        interceptor(message);
      } catch (error) {
        console.log("[Agent] Interceptor threw an error:", error);
      }
    }
  }

  static builder(config: AgentConfig) {
    return new AgentBuilder(config);
  }

  private buildToolSchemas() {
    return Array.from(this.toolMap.values()).map((t) => ({
      type: "function" as const,
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters,
      },
    }));
  }

  private toOpenAIMessages() {
    return [
      { role: "system", content: this.instructions },
      ...this.messageHistory.map((m) => {
        if (m.role === "assistant" && m.tool_calls) {
          return { role: "assistant", content: m.content || null, tool_calls: m.tool_calls };
        }
        if (m.role === "tool") {
          return { role: "tool", content: m.content, tool_call_id: m.tool_call_id };
        }
        return { role: m.role, content: m.content };
      }),
    ];
  }

  private async callLLM(): Promise<LLMCallResult> {
    try {
      const hasTools = this.toolMap.size > 0;

      const llmResponse = await this.openai.chat.completions.create({
        model: this.model,
        ...(hasTools ? { tools: this.buildToolSchemas(), tool_choice: "auto" as const } : {}),
        messages: this.toOpenAIMessages() as any,
      });

      const message = llmResponse.choices[0]?.message;
      if (!message) {
        return { ok: false, error: "LLM returned an empty response." };
      }
      return { ok: true, content: message.content ?? null, toolCalls: message.tool_calls ?? null };
    } catch (err: any) {
      const msg =
        err?.response?.data?.error?.message || err?.message || "Unknown error calling the LLM API.";
      return { ok: false, error: msg };
    }
  }

  public run(query: string, options: { stream: true }): AsyncGenerator<AgentEvent>;
  public run(query: string, options?: { stream?: false }): Promise<IMessage[]>;
  public run(
    query: string,
    options: RunOptions = {}
  ): Promise<IMessage[]> | AsyncGenerator<AgentEvent> {
    return options.stream ? this.runStreaming(query) : this.runBlocking(query);
  }

  private async runBlocking(query: string): Promise<IMessage[]> {
    this.messageHistory.push({ role: "user", content: query });

    for (let i = 0; i < this.MAX_LOOP; i++) {
      const llmResult = await this.callLLM();

      if (!llmResult.ok) {
        this.notifyInterceptors({ role: "assistant", content: `[error] ${llmResult.error}` });
        continue;
      }

      if (llmResult.toolCalls && llmResult.toolCalls.length > 0) {
        const assistantMsg: IMessage = {
          role: "assistant",
          content: llmResult.content ?? "",
          tool_calls: llmResult.toolCalls,
        };
        this.messageHistory.push(assistantMsg);
        this.notifyInterceptors(assistantMsg);

        for (const call of llmResult.toolCalls) {
          const functionName = call.function.name;
          const input = call.function.arguments;
          const tool = this.toolMap.get(functionName);

          let toolResult: string;
          if (!tool) {
            toolResult = `Error: function "${functionName}" does not exist.`;
          } else {
            try {
              toolResult = await tool.executer(input);
            } catch (err: any) {
              toolResult = `Error executing "${functionName}": ${err?.message || String(err)}`;
            }
          }

          const toolMsg: IMessage = { role: "tool", content: toolResult, tool_call_id: call.id };
          this.messageHistory.push(toolMsg);
          this.notifyInterceptors(toolMsg);
        }
        continue;
      }

      const rawText = llmResult.content ?? "";
      const assistantMsg: IMessage = { role: "assistant", content: rawText };
      this.messageHistory.push(assistantMsg);
      this.notifyInterceptors(assistantMsg);

      if (rawText.trim()) {
        return this.messageHistory;
      }
    }

    const timeoutMsg: IMessage = {
      role: "assistant",
      content: `Error: reached MAX_LOOP (${this.MAX_LOOP}) without a final answer.`,
    };
    this.messageHistory.push(timeoutMsg);
    this.notifyInterceptors(timeoutMsg);
    return this.messageHistory;
  }

  private async *runStreaming(query: string): AsyncGenerator<AgentEvent> {
    this.messageHistory.push({ role: "user", content: query });

    for (let i = 0; i < this.MAX_LOOP; i++) {
      let rawText = "";
      const toolCallBuffers: Record<number, { id?: string; name?: string; args: string }> = {};
      const hasTools = this.toolMap.size > 0;

      try {
        const stream = await this.openai.chat.completions.create({
          model: this.model,
          ...(hasTools ? { tools: this.buildToolSchemas(), tool_choice: "auto" as const } : {}),
          stream: true,
          messages: this.toOpenAIMessages() as any,
        });

        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta;
          if (!delta) continue;

          if (delta.content) {
            rawText += delta.content;
            yield { type: "token", content: delta.content };
          }

          if (delta.tool_calls) {
            for (const tc of delta.tool_calls) {
              const idx = tc.index;
              if (!toolCallBuffers[idx]) toolCallBuffers[idx] = { args: "" };
              if (tc.id) toolCallBuffers[idx].id = tc.id;
              if (tc.function?.name) toolCallBuffers[idx].name = tc.function.name;
              if (tc.function?.arguments) toolCallBuffers[idx].args += tc.function.arguments;
            }
          }
        }
      } catch (err: any) {
        const errorMsg = err?.message || "Unknown LLM streaming error";
        yield { type: "error", error: errorMsg };
        continue;
      }

      const toolCalls = Object.values(toolCallBuffers).filter((tc) => tc.name && tc.id);

      if (toolCalls.length > 0) {
        const formattedCalls = toolCalls.map((tc) => ({
          id: tc.id as string,
          type: "function" as const,
          function: { name: tc.name as string, arguments: tc.args },
        }));

        const assistantMsg: IMessage = { role: "assistant", content: rawText, tool_calls: formattedCalls };
        this.messageHistory.push(assistantMsg);
        this.notifyInterceptors(assistantMsg);

        for (const call of formattedCalls) {
          yield { type: "tool_call", functionName: call.function.name, input: call.function.arguments };

          const tool = this.toolMap.get(call.function.name);
          let toolResult: string;
          if (!tool) {
            toolResult = `Error: function "${call.function.name}" does not exist.`;
          } else {
            try {
              toolResult = await tool.executer(call.function.arguments);
            } catch (err: any) {
              toolResult = `Error executing "${call.function.name}": ${err?.message || String(err)}`;
            }
          }

          yield { type: "tool_result", functionName: call.function.name, result: toolResult };

          const toolMsg: IMessage = { role: "tool", content: toolResult, tool_call_id: call.id };
          this.messageHistory.push(toolMsg);
          this.notifyInterceptors(toolMsg);
        }
        continue;
      }

      if (rawText.trim()) {
        const assistantMsg: IMessage = { role: "assistant", content: rawText };
        this.messageHistory.push(assistantMsg);
        this.notifyInterceptors(assistantMsg);
        yield { type: "step", message: assistantMsg };
        yield { type: "done", history: this.messageHistory };
        return;
      }

      yield { type: "error", error: "LLM returned an empty response." };
    }

    const timeoutMsg: IMessage = {
      role: "assistant",
      content: `Error: reached MAX_LOOP (${this.MAX_LOOP}) without a final answer.`,
    };
    this.messageHistory.push(timeoutMsg);
    this.notifyInterceptors(timeoutMsg);
    yield { type: "error", error: timeoutMsg.content };
    yield { type: "done", history: this.messageHistory };
  }
}