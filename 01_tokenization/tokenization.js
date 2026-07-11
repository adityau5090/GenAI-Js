import { get_encoding } from "tiktoken";

const encoderForGPT2 = get_encoding('gpt2');

const encoded = encoderForGPT2.encode("Hello, I am Ekaksh!");

console.log(encoded)

const decoded = encoderForGPT2.decode(encoded)

console.log(new TextDecoder().decode(decoded));