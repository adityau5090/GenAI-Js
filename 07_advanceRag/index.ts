import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { queryRewriteFn } from "./src/queryRewritting";
import { ragTool } from "./src/ragTool";
import { ToolMessage } from "@langchain/core/messages";

async function init(userQuery: string) {
  console.log("User Query:", userQuery);

  const enhancedUserQuery = await queryRewriteFn(userQuery);

  const llm = new ChatGroq({
    model: "llama-3.3-70b-versatile",
    temperature: 0,
  });

  const llmWithTools = llm.bindTools([ragTool]);

  try {
    // First LLM call
    const aiMessage = await llmWithTools.invoke([
      {
        role: "user",
        content: enhancedUserQuery,
      },
    ]);

    // No tool call required
    if (!aiMessage.tool_calls?.length) {
      console.log("\n========== FINAL ANSWER ==========\n");
      console.log(aiMessage.content);
      return;
    }

    const messages: any[] = [
      {
        role: "user",
        content: enhancedUserQuery,
      },
      aiMessage,
    ];

    // Execute every tool call
    for (const toolCall of aiMessage.tool_calls) {
      console.log(`Tool Called: ${toolCall.name}`);

      const result = await ragTool.invoke(toolCall.args);
      console.log("tool result : ", result);
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content:
          typeof result === "string"
            ? result
            : JSON.stringify(result, null, 2),
      });
    }

    // Second LLM call
    const finalResponse = await llm.invoke(messages);

    console.log("\n========== FINAL ANSWER ==========\n");
    console.log(finalResponse.content);
    console.log(JSON.stringify(finalResponse, null, 2));
  } catch (error) {
    console.error("Error:", error);
  }
}

init("agile vs waterfall?");