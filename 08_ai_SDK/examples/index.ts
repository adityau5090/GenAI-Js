// import "dotenv/config";
// import { Agent } from "./app/ajent.js";
// import { cliAccessTool, weatherTool, writeFileTool } from "./app/tools.js";

// async function init() {
//   const agent: Agent = Agent.builder({
//     apiKey: process.env.OPENAI_API_KEY!,
//     model: "gpt-4o-mini",
//   })
//     .setInstructions("You are an expert coding and weather agent")
//     .tool(weatherTool)
//     .tool(cliAccessTool)
//     .tool(writeFileTool)
//     // .build();

//   const events = await agent.run("Write a 200 word paragraph explaining how photosynthesis works");

//   // for await (const event of events) {
//   //   switch (event.type) {
//   //     case "token":
//   //       process.stdout.write(event.content); // live streaming
//   //       break;
//   //     case "step":
//   //       process.stdout.write("\n"); // final answer already streamed via tokens
//   //       break;
//   //     case "tool_call":
//   //       console.log(`\n[tool_call] ${event.functionName}(${event.input})`);
//   //       break;
//   //     case "tool_result":
//   //       console.log(`[tool_result] ${event.result}`);
//   //       break;
//   //     case "error":
//   //       console.error(`\n[error] ${event.error}`);
//   //       break;
//   //     case "done":
//   //       console.log("\n\n[done] total messages:", event.history.length);
//   //       break;
//   //   }
//   // }

//   const result = events[events.length - 1];
//   console.log(result.content);
// }

// init();