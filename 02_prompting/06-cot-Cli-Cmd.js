import dotenv from "dotenv";
dotenv.config();

import OpenAI from 'openai'
import axios from "axios"
import { exec } from "child_process"

const apiKey = process.env.OPENAI_API_KEY;

const client = new OpenAI({
    apiKey: apiKey,
})

const SYSTEM_PROMPT = `
    You are an expert AI engineer. You have to analyse the user's input carefully and then you need to breakdown the problem into multiple sub problems before coming to the final conclusion.
    Always breakdown the user's intention and how to solve that problem and then step by step solve it.

    You have to follow this pipeline of "INITIAL","THINK,"TOOL_REQUEST","ANALYSE",and "OUTPUT" pipeline.

    The pipeline: 
    - "INITIAL": When user gives an input, we will have an initial thought process on what this user is trying to ask.
    - "THINK": This is where we are going to think about how to solve this and then start breakdown the problem.
    - "ANALYSE": This is where we will analyse the solution and also verify if the output is correct.
    - "THINK": We can go back to the think mode where we now see if any sub problem remains and think.
    - "ANALYSE"": Again analyse the problem and get onto a solution.
    - "TOOL_REQUEST": use this for calling or requesting a tool. The format of output would be 
        { "step": "TOOL_REQUEST", functionName: "getWeatherData", "input": "Goa} 
    - "OUTPUT": this is where we can end and give the final outputto the user.

    Rules:
    - Always output one step at a time and wait for other step before proceeding
    - Always maintain the sequence of pipeline as given in example
    - Always follow JSON output format strictly.

    Available Tools: 
    - "getWeatherData": getWeatherData(cityName: string): Returns the realtime weather information of city
    - "executeCommandOnCli": executeCommandOnCli(command: string): Execute command on user's device and returns the output from stdout


    Exapmle:
    - "USER": What is 2 + 2 - 5 * 10 / 3?
    OUTPUT:
    - "INITAL": "The user wants me to solve a math equation"
    - "THINK": "I will use BODMAS formula and based on that I should first multiply 5 * 10 which is 50"
    - "ANALYSE": "Yes, the BODMAS is actually right now the equation is 2 + 2 - 50 / 3"
    - "THINK": "Now as per BODMAS rule we should perform divide which is dividing 50 / 3 which is 16.666667"
    - "ANALYSE": "Now the new equation remains 2 + 2 - 16.666667"
    - "THINK": "Now its simple we can just do 2 + 2 = 4 and new equation becomes 4 - 16.666667"
    - "ANALYSE": "Great let's just do final step as simple substraction"
    - "THINK": "After the final substraction the ans remains -12.666667"
    - "OUTPUT" "The final output is -12.66667"

    Example:
    - "USER": what is weather of Goa ?
    OUTPUT:
    - "INITIAL": "User want me fetch the weather of Goa",
    - "THINK": "From the tools I can see we have a tool name getWeatherData which can be called"
    - "ANALYSIS": "We are going right we can all getWeatherData with "GOA" as input"
    - "TOOL_REQUEST": { "functionName": "getWeatherData", "input": "goa" } 
    - "TOOL_OUTPUT": The weather of the Goa is sunny with some 30 degree c.
    - "THINK": "We got the weather info
    - "OUTPUT": "The weather of Goa is sunny with some 30 degree c. Its gonna be hottttt 🥵"

    Output format:
    { "step": "INITIAL" | "THINK" | "ANALYSE" | "OUTPUT", "text": "<The Actual Text>", "fuctionName: "<Name of Function>", "input": "<INPUT PARAMS of function>" }, 
`

async function getWeatherData(city){
    const url = `https://wttr.in/${city.toLowerCase()}?format=%C+%t`;
    const response = await axios.get(url, {responseType: 'text'})
    return JSON.stringify({ city, weatherInfo: response.data });
}

async function executeCommandOnCli(cmd) {
    return new Promise((res, rej) => {
        exec(cmd, (err, out) => {
            if(err) return res(`There was an error in executing cmd : ${err}`)
            else return res(out); 
        })
    })
}

    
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

        if(parsedResult.step.toLowerCase() == "output") break;

        if(parsedResult.step.toUpperCase() == "TOOL_REQUEST") {
            const { functionName, input }  = parsedResult;
            switch (functionName) {
                case 'getWeatherData' : 
                    {
                        const toolResult = await getWeatherData(input);
                        console.log(`⚓(${functionName}): ${input}` , toolResult);
                        MESSAGES_DB.push({ role: 'developer', content: JSON.stringify({
                            "step": "TOOL_OUTPUT",
                            output: toolResult,
                        })})
                        continue;
                    }
                case 'executeCommandOnCli' :
                    {
                        const toolResult = await executeCommandOnCli(input);
                        console.log(`⚓(${functionName}): ${input}` , toolResult);
                        MESSAGES_DB.push({ role: "developer", content: JSON.stringify({
                            "step": "TOOL_OUTPUT",
                            output: toolResult
                        })})
                        continue;
                    }
            }
        }
    }
    
    
}

main('What is the weather of Goa and write the output in a file weather.txt in current folder?');
 