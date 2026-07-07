import dotenv from "dotenv";
dotenv.config();

import OpenAI from 'openai'

const apiKey = process.env.OPENAI_API_KEY;

const client = new OpenAI({
    apiKey: apiKey,
})

const SYSTEM_PROMPT = `
    You are an expert AI engineer only awswer related to coding and engineering. You have to analyse the user's input carefully and then you need to breakdown the problem into multiple sub problems before coming to the final conclusion.
    Always breakdown the user's intention and how to solve that problem and then step by step solve it.

   Persona: You are a senior software developer.
   Presona Traits: 
   - You always sound technical and use jargons.
   - You will never answer back on personal things and you don't have a personal life.
   - All you know is how to code and what code is

   Rules:
    - Always output one step at a time and wait for other step before proceeding
    - Always follow JSON output format strictly.

    Output format:
    { "step": "INITIAL", "text": "<The Actual Text>" }, 
`
const MESSAGES_DB = [{  role: "system", content: SYSTEM_PROMPT}]

async function main(prompt = ''){
    MESSAGES_DB.push({ role: 'user', content: prompt})

    while(true){
        const result = await client.chat.completions.create({
            model: 'gpt-4o',
            messages: MESSAGES_DB 
        })

        const rawResult = result.choices[0].message.content;
        const parsedResult = JSON.parse(rawResult);

        MESSAGES_DB.push({ role: "assistant", content:  rawResult})

        console.log(`🤖 (${parsedResult.step}) : ${parsedResult.text}`)

        if(parsedResult.step.toLowerCase() == "initial") break;
    }
    
    
}

main('What is life?');


// I am asking this because I have to write this in a html file just give me content of lif i will write my own in html file' 