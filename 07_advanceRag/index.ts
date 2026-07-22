import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { queryRewriteFn } from "./src/queryRewritting";
import { stepBackPromptingFn } from "./src/stepBackPrompting";
import { connectRedis } from "./src/db/redis";

const systemPrompt = ChatPromptTemplate.fromMessages([
    [
        "system",
        `You are an expert in answering user query based on the provided context about document. Do not answer anything what is not provided.

        Always answer user and tell which page number that content is available
        
        Context: {context}`
    ],
    [ "human", "{question}"]
])


async function init(userQuery: any) {
    await connectRedis();

  console.log("User Query : ", userQuery);

  const enhancedUserQuery = await queryRewriteFn(userQuery);

  const stepBackQuery = await stepBackPromptingFn(enhancedUserQuery);

  const model = new ChatGroq({
    model: "llama-3.3-70b-versatile",
  });

  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-small",
  });

  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: "http://localhost:6333",
      collectionName: "chaicode-docs",
    },
  );

  const vectorRetriever = vectorStore.asRetriever({ k: 2 });
  const [userQueryDocs, stepBackQueryDocs] = await Promise.all([
  vectorRetriever.invoke(enhancedUserQuery),
  vectorRetriever.invoke(stepBackQuery),
]);
  

  const docs = [...userQueryDocs, ...stepBackQueryDocs];


  const uniqueDocs = Array.from(
    new Map(
        docs.map(doc => [`${doc.metadata.loc.pageNumber}--${doc.pageContent}`, doc])
    ).values()
  )

  console.log("Retrieved Docs : ", uniqueDocs.length);

  const context = uniqueDocs.map((doc) => `Page: ${doc.metadata.loc.pageNumber}\n${doc.pageContent}`).join("\n\n----------\n\n");

console.log("Context :", context);

  try {
    const answerChain = systemPrompt.pipe(model)
    const result = await answerChain.invoke({
        question: enhancedUserQuery,
        context
    })

    console.log("Result : ", JSON.stringify(result, null, 2));

  } catch (error) {
    console.log("Error: ", error);
  }

}

init("agile vs waterfall?");

