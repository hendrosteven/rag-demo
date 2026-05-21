import type { Document } from '@langchain/core/documents';

export type RagResult = {
    answer: string;
    source: Array<{
        content: string;
        metadata: Record<string, unknown>;
        score?: number;
    }>;
};

export type AgentRoute = "rag" | "time" | "calculator" | "chat";

export type AgentStateType = {
    question: string;
    route?: AgentRoute;
    documents?: Document[];
    answer?: string;
}