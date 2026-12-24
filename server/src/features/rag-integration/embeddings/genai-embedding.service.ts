import { env } from "../../../core/config/env.js";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

const EMBEDDING_DIMENSIONS = 1536;

const embeddings = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001",
    apiKey: env.GOOGLE_API_KEY,
    outputDimensionality: EMBEDDING_DIMENSIONS,
});

export async function embedTexts(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];

    const vectors = await embeddings.embedDocuments(texts);

    if (vectors.length !== texts.length) {
        throw new Error("Embedding count does not match input text count.");
    }

    if (vectors.some((vector) => vector.length !== 1536)) {
        throw new Error("Expected 1,536 dimensions per embedding.");
    }

    return vectors;
}

export async function embedQueryText(text: string): Promise<number[]> {
    const query = text.trim();
    if (!query) {
        throw new Error("Query text cannot be empty.");
    }
    const vector = await embeddings.embedQuery(query);
    if (vector.length !== EMBEDDING_DIMENSIONS) {
        throw new Error(`Expected ${EMBEDDING_DIMENSIONS} dimensions for query embedding.`);
    }
    if (vector.some((val) => !Number.isFinite(val))) {
        throw new Error("Query embedding contains non-finite values.");
    }
    return vector;
}