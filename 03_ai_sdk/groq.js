import Groq from 'groq-sdk'
import { json } from 'zod'

const groq = new Groq({ 
    apiKey:''
})

async function init(userQuery) {
    const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages:[ 
            { role: 'system', content: "You are a helpful assistant. You have only 500 tokens to response so summarize your output"},
            {role: "user", content: userQuery}],
        temperature: 0.5,
        max_completion_tokens: 500,
        stream: true,
    })

    // console.log(response?.choices[0]?.message?.content || "Nope")
    for await (const chunk of response){
        const res = chunk.choices[0]?.delta?.content
        if(res){
            process.stdout.write(chunk.choices[0]?.delta?.content)
        }
    }
}

init("Tell me about RAG!");