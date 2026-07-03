import dotenv from "dotenv";
dotenv.config();

import OpenAI from 'openai'

const apiKey = process.env.OPENAI_API_KEY;

const client = new OpenAI({
    apiKey: apiKey,
})

async function main(){
    const result = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role : "user", content : "tell me what is 2 + 2"}]
    })
    console.log("Ans from openai : ", result.choices[0].message.content);
}

main()
