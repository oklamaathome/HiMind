import { HIMIND_BLOGS } from './data/himind.knowledge.js';
import { computeLexicalAndMetadataScore, tokenizeQuery } from './rag/retriever.js';

/**
 * Responsibility 1 — Blog Recommendations
 * Ranks existing HiMind blogs (`frontend/src/pages/BlogDetail.jsx`) against
 * the user's query, mood/emotions, topics, and RAG context scores.
 */
export function recommendBlogs({
  message = '',
  topics = [],
  emotions = [],
  triggers = [],
  ragItems = [],
  maxBlogs = 3,
  minScore = 0.18,
} = {}) {
  const queryText = [message, ...triggers].filter(Boolean).join(' ').trim();
  const queryTokens = tokenizeQuery(queryText);

  // Map highest RAG score per blog docId (if RAG matched a blog chunk semantically)
  const ragBlogBoost = new Map();
  for (const item of ragItems) {
    if (item.sourceType === 'blog') {
      const prev = ragBlogBoost.get(item.docId) ?? 0;
      if (item.score > prev) ragBlogBoost.set(item.docId, item.score);
    }
  }

  const scored = HIMIND_BLOGS.map((blog) => {
    const fullText = `${blog.intro} ${blog.sections.map((s) => `${s.heading} ${s.text}`).join(' ')}`;
    const baseScore = computeLexicalAndMetadataScore(
      {
        title: blog.title,
        sectionHeading: blog.category,
        text: fullText,
        topics: blog.topics,
        emotions: blog.emotions,
        keywords: blog.keywords,
      },
      { queryTokens, topics, emotions }
    );

    const ragScore = ragBlogBoost.get(`blog:${blog.slug}`) ?? 0;
    const finalScore = Number(
      Math.min(1, ragScore > 0 ? 0.65 * baseScore + 0.35 * ragScore : baseScore).toFixed(4)
    );

    const matchedTopics = topics.filter((t) => blog.topics.includes(t));
    const matchedEmotions = emotions.filter((e) => blog.emotions.includes(e));

    const reasons = [];
    if (matchedTopics.length) reasons.push(`topic: ${matchedTopics.join(', ')}`);
    if (matchedEmotions.length) reasons.push(`mood: ${matchedEmotions.join(', ')}`);
    if (ragScore > 0) reasons.push('semantic knowledge match');
    if (reasons.length === 0 && baseScore > 0) reasons.push('query keyword match');

    return {
      slug: blog.slug,
      title: blog.title,
      category: blog.category,
      route: blog.route,
      excerpt: blog.excerpt,
      matchReason: reasons.join('; ') || 'relevant HiMind article',
      score: finalScore,
    };
  })
    .filter((b) => b.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxBlogs);

  return scored;
}
