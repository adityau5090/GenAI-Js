import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { queryRewriteFn } from "./queryRewritting";
import { stepBackPromptingFn } from "./stepBackPrompting";
import { tool } from "@langchain/core/tools";


const systemPrompt = ChatPromptTemplate.fromMessages([
    [
        "system",
        `You are an expert in answering user query based on the provided context about document. Do not answer anything what is not provided.

        Always answer user and tell which page number that content is available
        
        Context: {context}`
    ],
    [ "human", "{question}"]
])


export const  ragTool = tool(
   async (userQuery: any) =>  {
    console.log(userQuery);
console.log(typeof userQuery);

  console.log("Query for rag : ", userQuery);

  const stepBackQuery = await stepBackPromptingFn(userQuery);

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
  vectorRetriever.invoke(userQuery),
  vectorRetriever.invoke(stepBackQuery),
]);
  console.log("User query docs: ", userQueryDocs)
  console.log("Stepback query docs: ", stepBackQueryDocs)

  const docs = [...userQueryDocs, ...stepBackQueryDocs];

  const uniqueDocs = Array.from(
    new Map(
        docs.map(doc => [`${doc.metadata.loc.pageNumber}--${doc.pageContent}`, doc])
    ).values()
  )

   if (uniqueDocs.length === 0) {
    return "No relevant documents found in the knowledge base.";
}

  console.log("Retrieved Docs : ", uniqueDocs.length);

  const context = uniqueDocs.map((doc) => `Page: ${doc.metadata.loc.pageNumber}\n${doc.pageContent}`).join("\n\n----------\n\n");

console.log("Context :", context);

  try {
    const answerChain = systemPrompt.pipe(model)
    const result = await answerChain.invoke({
        question: userQuery,
        context
    })

   

    console.log("Result : ", result.content.toString());
    return result.content.toString();

  } catch (error) {
    console.log("Error: ", error);
  }

},
{
    name: "advance_software_development_document",
    description: `Search the Advanced Software Development knowledge base.

Use this tool whenever the user asks about:
- SDLC
- Agile
- Waterfall
- Scrum
- Kanban
- Spiral Model
- RAD
- V-Model
- DevOps
- Software Engineering
- Software Testing
- Design Patterns
- Project Management
- Requirement Engineering
- UML
- Software Architecture

Always search this knowledge base before answering questions related to software development.
Do not answer from your own knowledge when this tool can provide relevant information.
`
}
)

