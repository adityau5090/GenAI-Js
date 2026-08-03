# your-agent-sdk-name

Minimal agent SDK with native tool calling and streaming. Works with OpenAI, Groq, and any OpenAI-compatible endpoint.

## Install
\`\`\`bash
npm install your-agent-sdk-name openai
\`\`\`

## Usage
\`\`\`typescript
import { Agent } from "your-agent-sdk-name";

const agent = Agent.builder({ apiKey: process.env.OPENAI_API_KEY! })
  .setInstructions("You are a helpful assistant.")
  .tool(myTool)
  .build();

const history = await agent.run("Hello!");
console.log(history[history.length - 1].content);

// or streaming:
for await (const event of agent.run("Hello!", { stream: true })) {
  if (event.type === "token") process.stdout.write(event.content);
}
\`\`\`

## Defining a tool
\`\`\`typescript
const myTool: ITool = {
  name: "getWeather",
  description: "Gets current weather for a city",
  parameters: {
    type: "object",
    properties: { location: { type: "string" } },
    required: ["location"],
  },
  async executer(rawInput) {
    const { location } = JSON.parse(rawInput);
    return `Weather in ${location}: sunny`;
  },
};
\`\`\`