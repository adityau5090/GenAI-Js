// import axios from "axios";
// import { ITool } from "./ajent.js";
// import fs from "fs";
// import path from 'path'
// import { exec } from "child_process";

// export const weatherTool: ITool = {
//   name: "fetchWeatherInfo",
//   description: "Fetches real time weather data by city name",
//   parameters: {
//     type: "object",
//     properties: {
//       location: { type: "string", description: "City name" },
//     },
//     required: ["location"],
//   },
//   async executer(rawInput: string) {
//     let parsed: { location: string };
//     try {
//       parsed = JSON.parse(rawInput);
//     } catch {
//       return `Error: input must be a JSON object with a "location" field, got: ${rawInput}`;
//     }
//     if (typeof parsed?.location !== "string") {
//       return `Error: missing or invalid "location" in input: ${rawInput}`;
//     }

//     try {
//       const url = `https://wttr.in/${encodeURIComponent(parsed.location.toLowerCase())}?format=%C+%t`;
//       const response = await axios.get(url, { responseType: "text" });
//       return JSON.stringify({ location: parsed.location, weatherInfo: response.data });
//     } catch (err: any) {
//       return `Error fetching weather for "${parsed.location}": ${err.message}`;
//     }
//   },
// };

// export const writeFileTool: ITool = {
//   name: "writeFile",
//   description:
//     "Create and Writes content in a file.",
// //   doc: 'writeFile(input: { path: string, content: string }): string — input must be a single JSON object string, e.g. "input": "{\\"path\\": \\"AI.cpp\\", \\"content\\": \\"...\\"}"',
//     parameters: {
//         type: "object",
//         properties: {
//             path: { type: "string", description: "File path to write to"},
//             content: { type: "string", description: "Full file content"}
//         },
//         required: ["path", "content"]
//     },
// async executer(rawInput: string) {
//   let parsed: { path: string; content: string };
//   try {
//     parsed = JSON.parse(rawInput);
//   } catch {
//     return `Error: input must be a JSON object with "path" and "content" fields, got: ${rawInput}`;
//   }
//   if (typeof parsed?.path !== "string" || typeof parsed.content !== "string") {
//     return `Error: missing or invalid "path"/"content" in input: ${rawInput}`;
//   }
//   try {
//     await fs.promises.mkdir(path.dirname(parsed.path), { recursive: true });
//     await fs.promises.writeFile(parsed.path, parsed.content, "utf8");
//     return `Wrote ${parsed.content.length} bytes to ${parsed.path}`;
//   } catch (err: any) {
//     return `Error writing file: ${err.message}`;
//   }
// }
// };

// export const cliAccessTool: ITool = {
//   name: "execCli",
//   description: "Runs a PowerShell CLI command on the user's machine and returns its output.",
//   parameters: {
//     type: "object",
//     properties: {
//       cliCMD: { type: "string", description: "The PowerShell command to execute" },
//     },
//     required: ["cliCMD"],
//   },
//   async executer(rawInput: string): Promise<string> {
//     let parsed: { cliCMD: string };
//     try {
//       parsed = JSON.parse(rawInput);
//     } catch {
//       return `Error: input must be a JSON object with a "cliCMD" field, got: ${rawInput}`;
//     }
//     if (typeof parsed?.cliCMD !== "string") {
//       return `Error: missing or invalid "cliCMD" in input: ${rawInput}`;
//     }

//     const psCmd = parsed.cliCMD.replace(/"/g, '\\"');

//     return new Promise<string>((resolve) => {
//       exec(`powershell -NoProfile -Command "${psCmd}"`, (err, stdout, stderr) => {
//         if (err) {
//           resolve(stderr || err.message);
//           return;
//         }
//         resolve(stdout);
//       });
//     });
//   },
// };