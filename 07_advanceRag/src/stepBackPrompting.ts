import { ChatPromptTemplate } from "@langchain/core/prompts"
import { ChatGroq } from "@langchain/groq";


const stepBackPrompt = ChatPromptTemplate.fromMessages([
    [
        "system",
        `You are an helpful AI specialized at abstracting user's question.
        You have to indetify the broader concepts, principles or topics needed to answer related to that question
        
        Return only ONE generalised search query
        Rules:
            - Do NOT make it too broad.
            - Preserve the main subject.
        
        Example:
        User: Why I am getting logged out evey hour?
        Output: Authentication, Session Management, JWT Expiration, Tokens

        Do not explain anything just give the keywords.`
    ],
    [ "human", "{question}" ],
])

const stepBackPromptingFn = async (userQuery : string): Promise<string> => {
    try {
        const model = new ChatGroq({
            model: "llama-3.1-8b-instant",
            temperature: 0,
        });

        const chain = stepBackPrompt.pipe(model);

        const stepBackResults = await chain.invoke({
            question: userQuery,
        });

        const stepBackQuery = stepBackResults.content.toString();
        console.log("Step Back Query : ",stepBackQuery);
        return stepBackQuery;

    } catch (error) {
        console.error("Error in stepbackpromting fn : ", error);
        throw error;
    } 
}

export { stepBackPromptingFn }