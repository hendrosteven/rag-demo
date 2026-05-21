import { PGVectorStore, DistanceStrategy } from "@langchain/community/vectorstores/pgvector";
import { env } from '../config/env.js'
import { createEmbeddings } from './embeddings.js';
import { PoolConfig } from 'pg';

export function createVectorStore() {
    const embeddings = createEmbeddings();


    const config = {
        postgresConnectionOptions: {
            type: 'postgres',
            host: env.postgres.host,
            port: env.postgres.port,
            user: env.postgres.user,
            password: env.postgres.password,
            database: env.postgres.database,
        } as PoolConfig,

        tableName: env.vectorTableName,

        columns: {
            idColumnName: 'id',
            vectorColumnName: 'vector',
            contetColumnName: 'content',
            metaColumnName: 'metadata',
        },

        distanceStrategy: "cosine" as DistanceStrategy,
    };

    return PGVectorStore.initialize(embeddings, config);
}
