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
        messages: [{ role : "user", content : `tell me what is 2 + 2 ? 
            Do not add anything extra in ans, take the samples from the exaples.
            Examples:
            - what is 5 + 4 ?
              Expected output: 9 (Nine)
            - what is 15 + 5 ?
              Expected output: 20 (Twenty)
        `}]
    })
    console.log("Ans from openai : ", result.choices[0].message.content);
}

main()
