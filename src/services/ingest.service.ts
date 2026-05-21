import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { createVectorStore } from '../lib/vector-store.js';

export async function ingestTextFile(filePath: string) {
    const fullPath = path.resolve(filePath);

    if (!fs.existsSync(fullPath)) {
        throw new Error(`File not found: ${fullPath}`);
    }

    const rawText = fs.readFileSync(fullPath, 'utf-8');

    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 100,
    });

    const chunks = await splitter.splitText(rawText);

    const documents = chunks.map((chunk, index) =>
        new Document({
            pageContent: chunk,
            metadata: {
                source: fullPath,
                chunkIndex: index,
                type: "training-document",
            },
        })
    );

    const ids = documents.map(() => uuidv4());

    const vectorStore = await createVectorStore();
    await vectorStore.addDocuments(documents, { ids });

    return {
        filePath: fullPath,
        totalChunks: documents.length,
    }
}