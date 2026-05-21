import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { ingestRouter } from './routes/ingest.routes.js';
import { agentRouter } from './routes/rag.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: "AI RAG Agent API is running",
    })
});

app.use('/api/ingest', ingestRouter);
app.use('/api/agent', agentRouter);

app.listen(env.port, () => {
    console.log(`Server is running on port ${env.port}`);
});