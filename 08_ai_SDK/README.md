# your-agent-sdk-name

Minimal agent SDK with native tool calling and streaming. Works with OpenAI, Groq, and any OpenAI-compatible endpoint.

## Install

```bash
npm install daemon-sdk openai
```

## Usage

```ts
import { Agent } from "daemon-sdk";

const agent = Agent.builder({
  apiKey: process.env.GROQ_API_KEY!,
  baseURL: "https://api.groq.com/openai/v1",
  model: "openai/gpt-oss-20b",
})
  .setInstructions("You are a helpful assistant.")
  .tool(myTool)
  .build();

const history = await agent.run("Hello!");
console.log(history.at(-1)?.content);

// Streaming
for await (const event of agent.run("Hello!", { stream: true })) {
  if (event.type === "token") {
    process.stdout.write(event.content);
  }
}
```

## Defining a tool

```ts
import type { ITool } from "daemon-sdk";

const myTool: ITool = {
  name: "getWeather",
  description: "Gets current weather for a city",
  parameters: {
    type: "object",
    properties: {
      location: { type: "string" },
    },
    required: ["location"],
  },
  async executer(rawInput) {
    const { location } = JSON.parse(rawInput);
    return `Weather in ${location}: sunny`;
  },
};
```