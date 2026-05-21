import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { createChatModel } from "../lib/llm.js";
import { createVectorStore } from "../lib/vector-store.js";
import type { RagResult } from "../types/index.js";

export async function retrieveDocuments(questions: string) {
    const vectorStore = await createVectorStore();

    const results = await vectorStore.similaritySearchWithScore(questions, 5);

    return results.map(([document, score]) => ({
        document,
        score
    }));
}

export async function askRag(questions: string): Promise<RagResult> {
    const model = createChatModel();

    const retrieved = await retrieveDocuments(questions);

    const context = retrieved.map((item, index) => {
        return `Document ${index + 1}:\n${item.document.pageContent}`;
    }).join("\n\n");

    const response = await model.invoke([
        new SystemMessage(`
            You are an AI Knowledge Assistant.
    
            Rules:
            1. Answer only based on the provided context.
            2. If the answer is not available in the context, say:
               "I don't know based on the provided documents."
            3. Use simple and clear language.
            4. Do not make up information.
            `),
        new HumanMessage(`
            Context:${context}\n\n
            Question: ${questions}
            `)
    ]);

    return {
        answer: String(response.content),
        source: retrieved.map((item) => ({
            content: item.document.pageContent,
            metadata: item.document.metadata,
            score: item.score,
        })),
    };
}