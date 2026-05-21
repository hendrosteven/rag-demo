import { ChatOpenAI } from '@langchain/openai';
import { env } from '../config/env.js'

export function createChatModel() {
    return new ChatOpenAI({
        model: env.ollamaModel,
        temperature: 0.2,
        apiKey: "ollama",
        configuration: {
            baseURL: env.ollamaBaseUrl,
        },
    });
}