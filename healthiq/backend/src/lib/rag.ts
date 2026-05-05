/**
 * RAG implementation with patient data and medical knowledge base.
 * Uses OpenAI embeddings and cosine similarity for vector search.
 */
import OpenAI from 'openai';
// @ts-expect-error cosine-similarity does not publish TypeScript declarations.
import cosineSimilarity from 'cosine-similarity';
import { env } from './env.js';
import { searchMedicalKnowledge } from './medicalKB.js';

interface Document {
  id: string;
  content: string;
  metadata: Record<string, unknown>;
}

interface VectorDoc extends Document {
  embedding: number[];
}

let vectorStore: VectorDoc[] = [];
let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY required for RAG');
  }
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }
  return openaiClient;
}

async function getEmbedding(text: string): Promise<number[]> {
  const client = getOpenAIClient();
  const response = await client.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0]?.embedding || [];
}

export async function addDocument(doc: Document): Promise<void> {
  try {
    const embedding = await getEmbedding(doc.content);
    vectorStore.push({ ...doc, embedding });
  } catch (error) {
    console.warn('Failed to embed document:', error);
  }
}

export async function searchSimilar(query: string, topK: number = 3): Promise<Document[]> {
  if (!vectorStore.length) return [];

  try {
    const queryEmbedding = await getEmbedding(query);
    const similarities = vectorStore.map((doc, index) => ({
      doc,
      similarity: cosineSimilarity(queryEmbedding, doc.embedding),
      index,
    }));

    similarities.sort((a, b) => b.similarity - a.similarity);

    return similarities.slice(0, topK).map((s) => s.doc);
  } catch (error) {
    console.warn('Failed to search similar documents:', error);
    return [];
  }
}

export function clearStore(): void {
  vectorStore = [];
}

export async function searchRelevantContent(query: string, topK: number = 5): Promise<Document[]> {
  const results: Document[] = [];

  // Search patient data
  if (vectorStore.length) {
    const patientResults = await searchSimilar(query, Math.ceil(topK / 2));
    results.push(...patientResults);
  }

  // Search medical knowledge base
  const medicalResults = searchMedicalKnowledge(query);
  if (medicalResults.length) {
    results.push(
      ...medicalResults.slice(0, Math.floor(topK / 2)).map((doc) => ({
        id: doc.id,
        content: doc.content,
        metadata: { source: 'medical_kb', category: doc.category, title: doc.title },
      }))
    );
  }

  return results.slice(0, topK);
}
