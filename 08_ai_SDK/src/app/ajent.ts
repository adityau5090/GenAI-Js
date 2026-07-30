import OpenAI from "openai";
import { HARNESS_PROMPT } from "./config.js";

export interface IMessage {
  role: "user" | "assistant" | "developer";
  content: string;
}

export interface ITool {
  name: string;
  description: string;
  doc?: string;
  executer: (input: string) => Promise<string>;
}

export type Interceptor = (message: IMessage) => void

export class AgentBuilder {
  public instructions: string | undefined;
  public toolList: ITool[];

  constructor() {
    this.toolList = [];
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
    return new Agent(this);
  }
}

export class Agent {
  private instructions: string;
  private messageHistory: IMessage[];
  private toolMap: Map<string, ITool>;
  private openai: OpenAI;
  private MAX_LOOP = 20;
  private interceptors: Interceptor[]

  constructor(builder: AgentBuilder) {
    this.toolMap = new Map();
    this.openai = new OpenAI({
      apiKey:
        "",
    });

    for (const t of builder.toolList) {
      this.toolMap.set(t.name, t);
    }

    this.messageHistory = [];
    this.interceptors = []

    this.instructions = `
            ${HARNESS_PROMPT}\n\n

            System Prompt: ${builder.instructions}

            Available Tools: 
            ${builder.toolList.map((t) => JSON.stringify({ functionName: t.name, functionDesc: t.description, functionDoc: t.doc })).join("\n")}
        `;
  }

  public attachInterceptors(interceptor: Interceptor){
    this.interceptors.push(interceptor)
  }

  private notifyInterceptors(message: IMessage){
    for( const interceptor of this.interceptors){
        interceptor(message);
    }
  }


  static builder() {
    return new AgentBuilder();
  }


  public printSystemPrompt() {
    console.log(this.instructions);
  }


  public async run(query: string) {
    this.messageHistory.push({ role: "user", content: query });

    for (let i = 0; i < this.MAX_LOOP; i++) {
      const llmResponse = await this.openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: this.instructions },
          ...this.messageHistory.map((e) => ({
            role: e.role,
            content: e.content,
          })),
        ],
      });

      const rawLLMResponse: string = llmResponse.choices[0]?.message
        .content as string;

      // Append LLM response to msg history
      this.messageHistory.push({ role: "assistant", content: rawLLMResponse });
      this.notifyInterceptors({role: "assistant", content: rawLLMResponse  })

      // parse the RAW LLM Response to JSON object
      const parsedResult = JSON.parse(rawLLMResponse);

      // if LLMresponse.step == "OUTPUT" break (stop Condition)
      if (parsedResult.step.toUpperCase() === "OUTPUT")
        return this.messageHistory;

      // if LLMresponse.step == "TOOL_REQUEST"

      if (parsedResult.step.toUpperCase() === "TOOL_REQUEST") {
        const { functionName, input } = parsedResult;

        const tool = this.toolMap.get(functionName);

        if (!tool) {
          this.messageHistory.push({
            role: "developer",
            content: `Error function with ${functionName} does not exist`,
          });
          continue;
        }

        const toolResult = await tool?.executer(input);

        this.messageHistory.push({
          role: "developer",
          content: JSON.stringify({
            functionName,
            input,
            toolResult,
          }),
        });
        this.notifyInterceptors({role: "developer",
          content: JSON.stringify({
            functionName,
            input,
            toolResult,
          })})
      }
    }
  }
}
