import 'dotenv/config'
import {GoogleGenAI} from "@google/genai"
const apiKey = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({apiKey});

async function init() {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: "Hey tell me about GOT!"
    })

    console.log(response.text);
}

init()