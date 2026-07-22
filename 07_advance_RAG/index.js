// const groqTask =  (async () => {
//         try {
//           const groqStream = await groq.chat.completions.create({
//             model:'openai/gpt-oss-20b',
//             messages: [
//               { role: "system", content: 'You are a helpful AI assistant. You have only 500 tokens to answer the question. Please provide a concise and clear answer. Summarize your answer in short form because you have only 500 tokens to answer.'},
//               { role: 'user', content: question }
//             ],
//             stream: true,
//             // max_completion_tokens: 500,
//           })

//           for await (const chunk of groqStream){
//             const text = chunk.choices[0].delta.content
//             if(text){
//               console.log("GROQ ::")
//               process.stdout.write(text)
//               send({ source: "groq", delta: text})
//             }
//           }
//         } catch (err) {
//           console.error("groq stream error:", err);
//           send({ source: "groq", error: "GROQ couldn't answer this time." });
//         } finally {
//           send({ source: "groq", done: true });
//         }
//       })()


