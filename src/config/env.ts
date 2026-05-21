import dotenv from 'dotenv';

dotenv.config();

export const env = {
    port: process.env.PORT || 3000,

    ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
    ollamaModel: process.env.OLLAMA_MODEL || 'qwen3:8b',

    ollamaEmbedingBaseUrl: process.env.OLLAMA_EMBEDDING_BASE_URL || 'http://localhost:11434',
    ollamaEmbedingModel: process.env.OLLAMA_EMBEDDING_MODEL || 'nomic-embed-text',

    postgres: {
        host: process.env.POSTGRES_HOST || 'localhost',
        port: Number(process.env.POSTGRES_PORT || '5432'),
        user: process.env.POSTGRES_USER || 'postgres',
        password: process.env.POSTGRES_PASSWORD || 'password',
        database: process.env.POSTGRES_DB || 'vector_db',
    },

    vectorTableName: process.env.VECTOR_TABLE_NAME || 'documents',
};