import 'dotenv/config';
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { OpenAIEmbeddings } from "@langchain/openai"
import { QdrantVectorStore } from "@langchain/qdrant"
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters"

const api = process.env.OPENAI_API_KEY;

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 100,
});

async function generateVectorEmbeddingsForFile(filePath: any){

    // load the pdf content as document
    const loader = new PDFLoader(filePath)
    const document = await loader.load();


    // initialize the embeddings
    const embeddings = new OpenAIEmbeddings({
        model: 'text-embedding-3-small',
        apiKey: api
    })

    const vectoreStore = await QdrantVectorStore.fromExistingCollection(
        embeddings, // use this embedding model
        {
            url: 'http://localhost:6333',
            collectionName: 'chaicode-docs',
        }
    );

    const chunks = await splitter.splitDocuments(document)
    console.log("Documents :", document)
    console.log("Chunks :", chunks)

    const BATCH_SIZE = 100;

for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
  const batch = chunks.slice(i, i + BATCH_SIZE);

  console.log(
    `Uploading batch ${i / BATCH_SIZE + 1} of ${Math.ceil(chunks.length / BATCH_SIZE)}`
  );

  await vectoreStore.addDocuments(batch);
}

console.log("All chunks indexed!");
    console.log("All the chunks are indexed...")
}

generateVectorEmbeddingsForFile('software.pdf')