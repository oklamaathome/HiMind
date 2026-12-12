import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_VECTOR_INDEX_PATH = path.resolve(__dirname, '../embeddings/vector-index.json');

const IndexedChunkSchema = z.object({
  chunkId: z.string().min(1),
  docId: z.string().min(1),
  sourceType: z.enum(['blog', 'screening_test', 'platform_info']),
  title: z.string().min(1),
  category: z.string().min(1),
  sectionHeading: z.string().optional(),
  route: z.string().min(1),
  topics: z.array(z.string()).default([]),
  emotions: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  text: z.string().min(1),
  embedding: z.array(z.number().finite()).min(1),
});

const VectorIndexSchema = z.object({
  version: z.number().int().positive(),
  status: z.enum(['unbuilt', 'ready']),
  model: z.string().min(1),
  dimensions: z.number().int().positive(),
  builtAt: z.string().nullable().optional(),
  note: z.string().optional(),
  chunks: z.array(z.unknown()),
});

const indexCache = new Map();

export function clearVectorStoreCache() {
  indexCache.clear();
}

export function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    const a = vecA[i];
    const b = vecB[i];
    if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return Math.max(0, Math.min(1, dot / (Math.sqrt(normA) * Math.sqrt(normB))));
}

/**
 * Loads and validates a local JSON vector index without throwing on missing or corrupted data.
 */
export async function loadVectorIndex(indexPath = DEFAULT_VECTOR_INDEX_PATH, { useCache = true } = {}) {
  const resolved = path.resolve(indexPath);
  if (useCache && indexCache.has(resolved)) {
    return indexCache.get(resolved);
  }

  let rawText;
  try {
    rawText = await fs.readFile(resolved, 'utf8');
  } catch (err) {
    if (err?.code === 'ENOENT') {
      return { status: 'unbuilt', dimensions: 768, chunks: [], valid: true, error: 'Index file not found' };
    }
    return { status: 'invalid', dimensions: 768, chunks: [], valid: false, error: err.message };
  }

  let parsedJson;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return { status: 'invalid', dimensions: 768, chunks: [], valid: false, error: 'Malformed JSON vector index' };
  }

  const envelope = VectorIndexSchema.safeParse(parsedJson);
  if (!envelope.success) {
    return { status: 'invalid', dimensions: 768, chunks: [], valid: false, error: 'Invalid vector index envelope' };
  }

  const { status, dimensions, model, chunks } = envelope.data;
  if (status === 'unbuilt' || chunks.length === 0) {
    const result = { status: 'unbuilt', model, dimensions, chunks: [], valid: true };
    if (useCache) indexCache.set(resolved, result);
    return result;
  }

  const validChunks = [];
  for (const rawChunk of chunks) {
    const parsedChunk = IndexedChunkSchema.safeParse(rawChunk);
    if (!parsedChunk.success || parsedChunk.data.embedding.length !== dimensions) {
      return {
        status: 'invalid',
        model,
        dimensions,
        chunks: [],
        valid: false,
        error: 'Corrupted or mismatched-dimension chunk vector in index',
      };
    }
    validChunks.push(parsedChunk.data);
  }

  const result = { status: 'ready', model, dimensions, chunks: validChunks, valid: true };
  if (useCache) indexCache.set(resolved, result);
  return result;
}
