import {Agent} from "./app/ajent.js"

async function init(){
    const agent: Agent = Agent.builder()
    .setInstructions("You are an export math agent")
    .build()

    agent.run("Hey, how are you?")
}

init()