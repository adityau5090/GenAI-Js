import 'dotenv/config'
import {OpenAI} from 'openai'

const client = new OpenAI();

async function init() {
    const response = await client.responses.create({
        model: "gpt-4o",
        input: "Hey I am Ekaksh, how are you ?"
    });
    console.log(response.output_text);
}

init();