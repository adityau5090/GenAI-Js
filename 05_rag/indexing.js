import 'dotenv/config';
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { OpenAIEmbeddings } from "@langchain/openai"
import { QdrantVectorStore } from "@langchain/qdrant"

const api = process.env.OPENAI_API_KEY;

async function generateVectorEmbeddingsForFile(filePath){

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

    await vectoreStore.addDocuments(document)
    console.log("All the documents are indexed...")
}

generateVectorEmbeddingsForFile('software.pdf')