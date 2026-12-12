import {
  HIMIND_BLOGS,
  HIMIND_SCREENING_TESTS,
  HIMIND_PLATFORM_DOCS,
} from '../data/himind.knowledge.js';

/**
 * Splits long text into overlapping word-window chunks when a section exceeds maxWords.
 */
function splitIntoWindows(text, { maxWords = 180, overlapWords = 30 } = {}) {
  const cleaned = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const words = cleaned.split(' ');
  if (words.length <= maxWords) return [cleaned];

  const windows = [];
  const step = Math.max(1, maxWords - overlapWords);
  for (let i = 0; i < words.length; i += step) {
    const slice = words.slice(i, i + maxWords).join(' ');
    if (slice) windows.push(slice);
    if (i + maxWords >= words.length) break;
  }
  return windows;
}

/**
 * Builds deterministic, section-aware knowledge chunks from existing HiMind blogs,
 * screening tests, and platform wellness documentation.
 */
export function buildKnowledgeChunks({
  blogs = HIMIND_BLOGS,
  tests = HIMIND_SCREENING_TESTS,
  platformDocs = HIMIND_PLATFORM_DOCS,
} = {}) {
  const chunks = [];

  for (const blog of blogs) {
    const introParts = splitIntoWindows(`${blog.title} (${blog.category}): ${blog.intro}`);
    introParts.forEach((part, idx) => {
      chunks.push({
        chunkId: `blog:${blog.slug}:intro:${idx}`,
        docId: `blog:${blog.slug}`,
        sourceType: 'blog',
        title: blog.title,
        category: blog.category,
        sectionHeading: 'Overview',
        route: blog.route,
        topics: blog.topics ?? [],
        emotions: blog.emotions ?? [],
        keywords: blog.keywords ?? [],
        text: part,
      });
    });

    for (const [sIdx, sec] of (blog.sections ?? []).entries()) {
      const secText = `${blog.title} — ${sec.heading}: ${sec.text}`;
      const parts = splitIntoWindows(secText);
      parts.forEach((part, pIdx) => {
        chunks.push({
          chunkId: `blog:${blog.slug}:sec${sIdx}:${pIdx}`,
          docId: `blog:${blog.slug}`,
          sourceType: 'blog',
          title: blog.title,
          category: blog.category,
          sectionHeading: sec.heading,
          route: blog.route,
          topics: blog.topics ?? [],
          emotions: blog.emotions ?? [],
          keywords: blog.keywords ?? [],
          text: part,
        });
      });
    }
  }

  for (const test of tests) {
    const summaryText = `${test.title} (${test.category}): ${test.description}. Includes ${test.questionCount} self-assessment questions. Topics: ${test.questionTexts.slice(0, 4).join(' ')}`;
    const parts = splitIntoWindows(summaryText);
    parts.forEach((part, idx) => {
      chunks.push({
        chunkId: `test:${test.id}:summary:${idx}`,
        docId: `test:${test.id}`,
        sourceType: 'screening_test',
        title: test.title,
        category: test.category,
        sectionHeading: 'Self-Assessment Overview',
        route: test.route,
        topics: test.topics ?? [],
        emotions: test.emotions ?? [],
        keywords: test.keywords ?? [],
        text: part,
      });
    });
  }

  for (const doc of platformDocs) {
    for (const [sIdx, sec] of (doc.sections ?? []).entries()) {
      const secText = `${doc.title} — ${sec.heading}: ${sec.text}`;
      const parts = splitIntoWindows(secText);
      parts.forEach((part, pIdx) => {
        chunks.push({
          chunkId: `platform:${doc.id}:sec${sIdx}:${pIdx}`,
          docId: `platform:${doc.id}`,
          sourceType: 'platform_info',
          title: doc.title,
          category: doc.category,
          sectionHeading: sec.heading,
          route: doc.route,
          topics: doc.topics ?? [],
          emotions: doc.emotions ?? [],
          keywords: [],
          text: part,
        });
      });
    }
  }

  return chunks;
}
