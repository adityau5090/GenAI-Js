import 'dotenv/config'
import { OpenAIEmbeddings } from "@langchain/openai"
import { QdrantVectorStore } from "@langchain/qdrant"
import OpenAI from 'openai';

const api = process.env.OPENAI_API_KEY;

const client = new OpenAI({
    apiKey: api
})
async function query(userQuery){

    const embeddings = new OpenAIEmbeddings({
        model: 'text-embedding-3-small',
        apiKey: api
    })

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
        embeddings,
        {
            url: 'http://localhost:6333',
            collectionName: 'chaicode-docs'
        }
    )

    const vectorRetriever = vectorStore.asRetriever({ k: 5 });
    const results = await vectorRetriever.invoke(userQuery);

    const systemPrompt =   `
    You are an expert in answering user query based on the provided context about document. Do not answer anything what is not provided.

    Always answer user in short and tell which page number that content is available
    Use Documents : ${results.map(e => JSON.stringify({ pageContent : e.pageContent,  pageNumber: e.metadata.loc.pageNumber})).join('\n\n')}`

    // console.log(systemPrompt);
    const response = client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            { role: 'system', content: systemPrompt},
            { role: 'user', content: userQuery}
        ]
    })

    console.log("LLM response : ", (await response).choices[0].message.content);
}

query('what is waterfall model ?')