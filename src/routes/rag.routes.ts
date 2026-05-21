import { Router } from 'express';
import { z } from 'zod';
import { askRag } from '../services/rag.service.js';
import { askAgent } from '../services/agent.graph.js';

export const agentRouter = Router();

const questionSchema = z.object({
    question: z.string().min(1, "Question is required"),
});

agentRouter.post('/rag', async (req, res) => {
    try {
        const { question } = questionSchema.parse(req.body);
        const result = await askRag(question);
        res.json(result);
    } catch (error) {
        console.error("Error in /rag route:", error);
        res.status(400).json({
            error: "Failed to ask RAG"
        });
    }
});

agentRouter.post('/ask', async (req, res) => {
    try {
        const body = questionSchema.parse(req.body);
        const result = await askAgent(body.question);
        res.json(result);
    } catch (error) {
        console.error("Error in /ask route:", error);
        res.status(400).json({
            error: "Failed to ask Agent"
        });
    }
});

