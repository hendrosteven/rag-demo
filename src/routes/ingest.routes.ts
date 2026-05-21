import { Router } from 'express';
import { z } from 'zod';
import { ingestTextFile } from '../services/ingest.service.js';

export const ingestRouter = Router();

const ingestSchema = z.object({
    filePath: z.string().min(1, "File path is required"),
});

ingestRouter.post('/', async (req, res) => {
    try {
        const body = ingestSchema.parse(req.body);
        const result = await ingestTextFile(body.filePath);
        res.json(
            {
                message: `Successfully ingested file: ${result.filePath}`,
                result
            }
        );
    } catch (error) {
        console.error("Error during ingestion:", error);
        res.status(400).json(
            { error: error instanceof Error ? error.message : "Failed to ingest document" }
        )
    }
});