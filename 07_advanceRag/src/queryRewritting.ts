import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGroq } from "@langchain/groq";

const rewritePrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `
            You are a query rewriting assistant.
            Your task is ONLY to rewrite the user's query.

            Rules:
            - Fix spelling mistakes.
            - Fix grammar.
            - Expand abbreviations when obvious.
            - Preserve the original intent.
            - Do not answer.
            - Do not use quotation marks.
            - Do not use markdown.
            - Do not add extra information.
            - Return only the rewritten query.

            Example:
            User: "explane async task in node js"
            Output: "Explain asynchronous tasks in Node.js."

            User: "jwt expire login issue"
            Output: "Why do users get logged out when a JWT expires?"
            `,
  ],
  ["human", "{question}"],
]);

const queryRewriteFn = async (userQuery: string): Promise<string>  => {
  try {
    const model = new ChatGroq({
    model: "llama-3.1-8b-instant",
    temperature: 0,
  });

  const chain = rewritePrompt.pipe(model);

  const result = await chain.invoke({
    question: userQuery,
  });

  const res = result.content.toString().trim().replace(/^"(.*)"$/, "$1");

  console.log("Enhanced user query : ", res);
  return res;
  } catch (error) {
    console.log("Error : ",error);
    throw error;
  }
};

export { queryRewriteFn }

// queryRewriteFn("why node js is fast")
