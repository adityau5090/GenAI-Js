import 'dotenv/config'
import { OpenAI } from "openai";
import { z } from 'zod'
import { zodTextFormat } from "openai/helpers/zod"

// console.log("Key : ", process.env.OPENAI_API_KEY)
const riskSchema = z.object({
    title: z.string().describe("Actual title for risk"),
    tags: z.array(z.string()).describe('3-4 tags for risk'),
    score: z.number().min(1).max(5).describe('risk level out of 5') 
})

const outputSchema = z.object({
    risks: z.array(riskSchema).describe("array of risks")
})
const client = new OpenAI();

async function init(){
    const response = await client.responses.parse({
        model: "gpt-4o-mini",
        text: {
            format: zodTextFormat(outputSchema, "risks")
        },
        input: `
            Extract the risks from this documentation - 
Web Hosting is a service that stores website files on a server and makes them accessible over the internet. It allows users to access a website using its domain name. Web hosting providers offer server space, security, and technical support. Common types of web hosting include Shared, VPS, Dedicated, and Cloud hosting.
        `
    })
    
    console.log(response.output_parsed)
}

init().catch(console.error)