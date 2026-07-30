import axios from "axios";
import {Agent} from "./app/ajent.js"
import type { ITool } from "./app/ajent.js"

const weatherTool:ITool = {
    name: 'fetchWeatherInfo',
    description: "Fetches real time weather data by cityname",
    doc: "fetchWeatherInfo(cityName: string): WeatherReport",
    async executer(cityname){
        const url = `https://wttr.in/${cityname.toLowerCase()}?format=%C+%t`;
        const response = await axios.get(url, {responseType: 'text' });
        return JSON.stringify({cityname , weatherInfo: response.data });
    }
}

async function init(){
    const agent: Agent = Agent.builder()
    .setInstructions("You are an expert weather agent")
    .tool(weatherTool)
    .build()

    agent.attachInterceptors(message => console.log(`Message : ${message.role}, ${message.content}`))
    // agent.run("Hey, how are you?")
    const result = await agent.run('Can you give me weather of Delhi and Varanasi?')
    console.log(result![result?.length! - 1]);
}

init()