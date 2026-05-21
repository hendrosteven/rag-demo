import { OllamaEmbeddings } from "@langchain/ollama";
import { env } from '../config/env.js'

export function createEmbeddings() {
    return new OllamaEmbeddings({
        model: env.ollamaEmbedingModel,
        baseUrl: env.ollamaEmbedingBaseUrl,
    });
}

