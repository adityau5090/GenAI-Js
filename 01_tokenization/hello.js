import { OpenAI } from "openai";

const client = new OpenAI({
  apiKey: "",
});

client.chat.completions
  .create({
    messages: [{ role: "user", content: "Hello Ji! how are you?" }],
  })
  .then((response) => {
    console.log(response);
  });
