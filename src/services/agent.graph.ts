import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { Document } from "@langchain/core/documents";
import { createChatModel } from "../lib/llm.js";
import { retrieveDocuments } from "./rag.service.js";
import { calculatorTool, getCurrentTimeTool } from "./tools.service.js";
import { create } from "node:domain";

type Route = "rag" | "calculator" | "time" | "chat";

const AgentState = Annotation.Root({
    question: Annotation<string>(),
    route: Annotation<Route | undefined>(),
    documents: Annotation<Document[]>({
        reducer: (_oldValue, newValue) => newValue,
        default: () => [],
    }),
    answer: Annotation<string | undefined>(),
});

async function routeNode(state: typeof AgentState.State) {
    const question = state.question.toLocaleLowerCase();

    if (
        question.includes("policy") ||
        question.includes("leave") ||
        question.includes("remote") ||
        question.includes("training") ||
        question.includes("expense") ||
        question.includes("document") ||
        question.includes("payroll") ||
        question.includes("hr")
    ) {
        return {
            route: "rag" as Route,
        };
    }

    if (
        question.includes("time") ||
        question.includes("date") ||
        question.includes("hour")
    ) {
        return {
            route: "time" as Route,
        };
    }

    if (
        question.includes("calculate") ||
        question.includes("compute") ||
        question.includes("evaluate") ||
        question.includes("number") ||
        question.includes("sum") ||
        question.includes("+") ||
        question.includes("-") ||
        question.includes("*") ||
        question.includes("/")
    ) {
        return {
            route: "calculator" as Route,
        };
    }

    return {
        route: "chat" as Route,
    };
}

async function retrievenode(state: typeof AgentState.State) {
    const retrieved = await retrieveDocuments(state.question);

    return {
        documents: retrieved.map((item) => item.document),
    }
}

async function answerNode(state: typeof AgentState.State) {
    const model = createChatModel();

    const context = state.documents
        .map((doc, index) => `Document ${index + 1}:\n ${doc.pageContent}`)
        .join("\n\n");

    const response = await model.invoke([
        new SystemMessage(`
            You are an AI Knowledge Assistant.

            Answer only from the provided context.
            If the answer is not in the context, say:
            "I don't know based on the provided documents."
        `),
        new HumanMessage(`
            Context:
            ${context}

            Question:
            ${state.question}
        `),
    ]);

    return {
        answer: String(response.content),
    };
}

async function timeToolNode() {
    const time = await getCurrentTimeTool();

    return {
        answer: time
    };
}

async function calculatorToolNode(state: typeof AgentState.State) {
    const result = await calculatorTool(state.question);

    return {
        answer: result
    };
}

async function normalChatNode(state: typeof AgentState.State) {
    const model = createChatModel();

    const response = await model.invoke([
        new SystemMessage(`
            You are a helpful assistant.
            Answer the question to the best of your ability.
        `),
        new HumanMessage(state.question),
    ]);

    return {
        answer: String(response.content),
    };
}

function decideRoute(state: typeof AgentState.State) {
    return state.route || "chat";
}

export function createAgentGraph() {
    const workflow = new StateGraph(AgentState)
        .addNode("router", routeNode)
        .addNode("retrieve", retrievenode)
        .addNode("ragAgent", answerNode)
        .addNode("timeTool", timeToolNode)
        .addNode("calculatorTool", calculatorToolNode)
        .addNode("normalChat", normalChatNode)

        .addEdge(START, "router")

        .addConditionalEdges("router", decideRoute, {
            rag: "retrieve",
            time: "timeTool",
            calculator: "calculatorTool",
            chat: "normalChat",
        })

        .addEdge("retrieve", "ragAgent")
        .addEdge("ragAgent", END)
        .addEdge("timeTool", END)
        .addEdge("calculatorTool", END)
        .addEdge("normalChat", END);

    return workflow.compile();
};

export async function askAgent(question: string) {
    const graph = createAgentGraph();

    const result = await graph.invoke({
        question,
    });

    return {
        route: result.route,
        answer: result.answer,
        documents: result.documents?.map((doc) => ({
            content: doc.pageContent,
            metadata: doc.metadata,
        })) || [],
    }
}