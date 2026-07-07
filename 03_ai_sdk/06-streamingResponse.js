import 'dotenv/config'
import { OpenAI } from "openai";

const client = new OpenAI();

async function init(){
    const stream = await client.responses.create({
        model: "gpt-4o-mini",
        input: [
            {
                role: "user",
                content: "Say 'double bubble bath' ten times fast.",
            },
        ],
        stream: true,
    })
    
    for await (const event of stream) {
        if(event && event.delta){
            process.stdout.write(event.delta);
        }
    }

}

init().catch(console.error)