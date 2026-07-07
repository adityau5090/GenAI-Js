import 'dotenv/config'
import { OpenAI } from "openai";
import { GoogleGenAI } from '@google/genai';
import promptSync from 'prompt-sync'

const prompt = promptSync();

const openai = new OpenAI();
const gemini = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
})

async function openAiCall(token){
    const response = await openai.responses.create({
        model:"gpt-4o-mini",
        input: token
    })

    return response.output_text;
}

async function geminiCall(token){
    const response = await gemini.models.generateContent({
        model:"gemini-2.5-flash-lite",
        contents: token
    })

    return response.text
}

async function judge(tokens) {
    const response = await openai.responses.create({
        model:'gpt-4o',
        instructions: "Behave like a judge and give the best output by comparing the inputs",
        input:[
            {
                role : "system",
                content: `You are helpful AI assistant behave like a judge, You analyze the query and its output's given to you and check them and finalize the best one from them on the basis of asked question and give it back in response and also include why it is good than other one`
            },
            {
                role: "user",
                content: `Question :${tokens.question}
                Answer 1: ${tokens.gpt}
                Answer 2: ${tokens.google} 
                
                Compare both answers and select the better one form both and then explain why it is better,then provide the final answer only once`
            }
        ]
    })

    return response.output_text;
}

async function init(){
    const token = prompt("Enter query : ");

    const [gptAnswer, geminiAnswer] = await Promise.all([
        openAiCall(token),
        geminiCall(token)
    ])

    console.log("OpenAi :", gptAnswer);
    console.log("Gemini : ", geminiAnswer);

    const finalAnswer = await judge({question: token, gpt: gptAnswer, google: geminiAnswer})

    console.log("Judges answer : ",finalAnswer);
}

init()