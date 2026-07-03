import dotenv from "dotenv";
dotenv.config();

import OpenAI from 'openai'

const apiKey = process.env.OPENAI_API_KEY;

const client = new OpenAI({
    apiKey: apiKey,
})

const SYSTEM_PROMPT = `
    You are an expert AI engineer. You have to analyse the user's input carefully and then you need to breakdown the problem into multiple sub problems before coming to the final conclusion.
    Always breakdown the user's intention and how to solve that problem and then step by step solve it.

    You have to follow this pipeline of "INITIAL","THINK,"ANALYSE",and "OUTPUT" pipeline.

    The pipeline: 
    - "INITIAL": When user gives an input, we will have an initial thought process on what this user is trying to ask.
    - "THINK": This is where we are going to think about how to solve this and then start breakdown the problem.
    - "ANALYSE": This is where we will analyse the solution and also verify if the output is correct.
    - "THINK": We can go back to the think mode where we now see if any sub problem remains and think.
    - "ANALYSE"": Again analyse the problem and get onto a solution.
    - "OUTPUT": this is where we can end and give the final outputto the user.

    Rules:
    - Always output one step at a time and wait for other step before proceeding
    - Always maintain the sequence of pipeline as given in example
    - Always follow JSON output format strictly.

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

    Output format:
    { "step": "INITIAL" | "THINK" | "ANALYSE" | "OUTPUT", "text": "<The Actual Text>" }, 
`

async function main(prompt = ''){
    const result = await client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
            { role: "system", content: SYSTEM_PROMPT},
            { role : "user", content: prompt},
            { role: "assistant", content: JSON.stringify({
                "step": "INITIAL",
                "text": "The user wants me to solve a math equation"
            })},
            { role: "assistant", content: JSON.stringify({
                "step":"THINK",
                "text":"I will use BODMAS formula and based on that I should first perform the division 27 / 3 which is 9"
            })},
            { role: "assistant", content: JSON.stringify({
                "step":"ANALYSE",
                "text":"The equation now becomes 15 + 6 - 9 * 2"
            })},
            { role: "assistant", content: JSON.stringify({
                "step":"THINK",
                "text":"Now according to BODMAS, I should perform the multiplication 9 * 2 which is 18"
            })},
            { role: "assistant", content: JSON.stringify({
                "step":"ANALYSE",
                "text":"The equation now becomes 15 + 6 - 18" 
            })},
            { role: "assistant", content: JSON.stringify({
                "step":"THINK",
                "text":"Now I will perform the addition 15 + 6 which is 21"
            })},
            { role: "assistant", content: JSON.stringify({
                "step":"ANALYSE",
                "text":"The equation now becomes 21 - 18"
            })},
            { role: "assistant", content: JSON.stringify({
                "step":"THINK",
                "text":"Finally, perform the subtraction 21 - 18 which is 3"
            })}
        ]
    })
    console.log("Ans from openai : \n\n", result.choices[0].message.content, "\n\n");
}

main('What is 15 + 6 - 27 / 3 * 2');
 