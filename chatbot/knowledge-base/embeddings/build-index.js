import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildKnowledgeChunks } from '../rag/chunker.js';
import {
  DEFAULT_EMBEDDING_DIMENSIONS,
  DEFAULT_EMBEDDING_MODEL,
  embedTexts,
  getEmbeddingDimensions,
  getEmbeddingModel,
  isEmbeddingConfigured,
} from './embedding.client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_INDEX_PATH = path.resolve(__dirname, 'vector-index.json');

export function createUnbuiltIndex({
  model = DEFAULT_EMBEDDING_MODEL,
  dimensions = DEFAULT_EMBEDDING_DIMENSIONS,
  reason = 'GEMINI_API_KEY is not configured; using keyword/metadata fallback.',
} = {}) {
  return {
    version: 1,
    status: 'unbuilt',
    model,
    dimensions,
    builtAt: null,
    note: reason,
    chunks: [],
  };
}

/**
 * Builds the local precomputed JSON vector index from HiMind's grounded chunks.
 * Never generates fake vectors: if Gemini is unavailable or unconfigured, writes
 * a clearly marked `status: "unbuilt"` index with empty `chunks`.
 */
export async function buildVectorIndex({
  outputPath = DEFAULT_INDEX_PATH,
  batchSize = 16,
  embedBatchFn,
  isConfiguredFn = isEmbeddingConfigured,
} = {}) {
  const model = getEmbeddingModel();
  const dimensions = getEmbeddingDimensions();
  const canEmbed = Boolean(embedBatchFn || isConfiguredFn());

  if (!canEmbed) {
    const unbuilt = createUnbuiltIndex({
      model,
      dimensions,
      reason: 'GEMINI_API_KEY is not configured; index left unbuilt without fake vectors.',
    });
    await fs.writeFile(outputPath, `${JSON.stringify(unbuilt, null, 2)}\n`, 'utf8');
    return unbuilt;
  }

  const rawChunks = buildKnowledgeChunks();
  const indexedChunks = [];

  try {
    for (let i = 0; i < rawChunks.length; i += batchSize) {
      const batch = rawChunks.slice(i, i + batchSize);
      const vectors = embedBatchFn
        ? await embedBatchFn(batch.map((c) => c.text))
        : await embedTexts(
            batch.map((c) => c.text),
            {
              taskType: 'RETRIEVAL_DOCUMENT',
              model,
              outputDimensionality: dimensions,
            }
          );

      batch.forEach((chunk, idx) => {
        const vec = vectors[idx];
        if (!Array.isArray(vec) || vec.length !== dimensions) {
          throw new Error(`Invalid embedding returned for chunk ${chunk.chunkId}`);
        }
        indexedChunks.push({
          ...chunk,
          embedding: vec,
        });
      });
    }
  } catch (err) {
    const unbuilt = createUnbuiltIndex({
      model,
      dimensions,
      reason: `Gemini embedding unavailable (${err.message}); index left unbuilt without fake vectors.`,
    });
    await fs.writeFile(outputPath, `${JSON.stringify(unbuilt, null, 2)}\n`, 'utf8');
    return unbuilt;
  }

  const built = {
    version: 1,
    status: 'ready',
    model,
    dimensions,
    builtAt: new Date().toISOString(),
    chunkCount: indexedChunks.length,
    chunks: indexedChunks,
  };

  await fs.writeFile(outputPath, `${JSON.stringify(built, null, 2)}\n`, 'utf8');
  return built;
}

const argPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (argPath === __filename) {
  const result = await buildVectorIndex();
  console.log(
    JSON.stringify({
      status: result.status,
      model: result.model,
      dimensions: result.dimensions,
      chunkCount: result.chunks.length,
      note: result.note ?? null,
    })
  );
}
