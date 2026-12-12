import { normalizeText, toRegex } from '../../shared/utils/text.js';
import { embedQuery, isEmbeddingConfigured } from '../embeddings/embedding.client.js';
import { buildKnowledgeChunks } from './chunker.js';
import { cosineSimilarity, DEFAULT_VECTOR_INDEX_PATH, loadVectorIndex } from './vector-store.js';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'do', 'for', 'from',
  'have', 'how', 'i', 'im', 'in', 'is', 'it', 'me', 'my', 'of', 'on', 'or',
  'please', 'should', 'some', 'tell', 'that', 'the', 'this', 'to', 'what',
  'when', 'where', 'which', 'who', 'why', 'with', 'would', 'you', 'your',
]);

export function tokenizeQuery(rawText) {
  const normalized = normalizeText(rawText);
  if (!normalized) return [];
  const words = normalized
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return [...new Set(words)];
}

/**
 * Deterministic keyword + Member 1 metadata (topics/emotions) score in [0, 1].
 */
export function computeLexicalAndMetadataScore(chunk, { queryTokens = [], topics = [], emotions = [] }) {
  const hayText = normalizeText(`${chunk.title} ${chunk.sectionHeading ?? ''} ${chunk.text}`);
  const keywordPool = (chunk.keywords ?? []).map(normalizeText);

  let keywordScore = 0;
  if (queryTokens.length > 0) {
    let matchedTokens = 0;
    for (const token of queryTokens) {
      const exactOrStem = toRegex(`${token}*`).test(hayText) || keywordPool.some((kw) => kw.includes(token));
      if (exactOrStem) matchedTokens += 1;
    }
    keywordScore = Math.min(1, matchedTokens / Math.max(1, Math.min(queryTokens.length, 4)));
  }

  const activeTopics = topics.filter((t) => t && t !== 'other' && t !== 'unknown');
  const topicMatches = activeTopics.filter((t) => (chunk.topics ?? []).includes(t)).length;
  const topicScore = activeTopics.length > 0 ? Math.min(1, topicMatches / activeTopics.length) : 0;

  const activeEmotions = emotions.filter((e) => e && e !== 'neutral' && e !== 'unknown');
  const emotionMatches = activeEmotions.filter((e) => (chunk.emotions ?? []).includes(e)).length;
  const emotionScore = activeEmotions.length > 0 ? Math.min(1, emotionMatches / activeEmotions.length) : 0;

  if (queryTokens.length === 0) {
    return Number((0.7 * topicScore + 0.3 * emotionScore).toFixed(4));
  }
  return Number(Math.min(1, 0.6 * keywordScore + 0.25 * topicScore + 0.15 * emotionScore).toFixed(4));
}

/**
 * Responsibility 4 — Hybrid RAG retrieval over HiMind's grounded knowledge base.
 * Combines cosine similarity from `vector-index.json` (when ready and Gemini embeddings
 * are available) with deterministic keyword & Member 1 metadata fallback.
 */
export async function retrieveRagContext({
  message = '',
  topics = [],
  emotions = [],
  triggers = [],
  topK = 4,
  minScore = 0.25,
  indexPath = DEFAULT_VECTOR_INDEX_PATH,
  embedQueryFn,
  useCache = true,
} = {}) {
  const index = await loadVectorIndex(indexPath, { useCache });
  const queryText = [message, ...triggers].filter(Boolean).join(' ').trim();
  const queryTokens = tokenizeQuery(queryText);

  let queryVector = null;
  let embeddingUsed = false;

  if (index.status === 'ready' && index.chunks.length > 0 && queryText) {
    try {
      if (embedQueryFn) {
        queryVector = await embedQueryFn(queryText);
      } else if (isEmbeddingConfigured()) {
        queryVector = await embedQuery(queryText);
      }
      if (Array.isArray(queryVector) && queryVector.length === index.dimensions) {
        embeddingUsed = true;
      } else {
        queryVector = null;
      }
    } catch {
      queryVector = null;
      embeddingUsed = false;
    }
  }

  const candidateChunks =
    index.status === 'ready' && index.chunks.length > 0 ? index.chunks : buildKnowledgeChunks();

  const scored = candidateChunks
    .map((chunk) => {
      const lexicalScore = computeLexicalAndMetadataScore(chunk, { queryTokens, topics, emotions });
      const semanticScore =
        embeddingUsed && Array.isArray(chunk.embedding)
          ? cosineSimilarity(queryVector, chunk.embedding)
          : 0;

      const finalScore = embeddingUsed
        ? Number((0.65 * semanticScore + 0.35 * lexicalScore).toFixed(4))
        : lexicalScore;

      const retrievalMode = embeddingUsed
        ? lexicalScore > 0
          ? 'hybrid'
          : 'semantic'
        : 'keyword';

      return {
        chunkId: chunk.chunkId,
        docId: chunk.docId,
        sourceType: chunk.sourceType,
        title: chunk.title,
        category: chunk.category,
        sectionHeading: chunk.sectionHeading,
        route: chunk.route,
        text: chunk.text,
        score: finalScore,
        retrievalMode,
      };
    })
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score);

  // Deduplicate to at most 2 chunks per source document for diverse context.
  const perDocCount = new Map();
  const results = [];
  for (const item of scored) {
    const count = perDocCount.get(item.docId) ?? 0;
    if (count >= 2) continue;
    perDocCount.set(item.docId, count + 1);
    results.push(item);
    if (results.length >= topK) break;
  }

  return {
    items: results,
    indexStatus: index.status,
    embeddingUsed,
    ragMode: results.length === 0 && !queryText && topics.length === 0 ? 'skipped' : embeddingUsed ? 'hybrid' : 'keyword-fallback',
  };
}
