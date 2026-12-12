import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

delete process.env.GEMINI_API_KEY;

import frontendTests from '../../../frontend/src/tests/data/tests.js';
import { runDetection } from '../../detection/detection.service.js';
import { retrieveKnowledge } from '../retrieval.service.js';
import { RetrievalResultSchema } from '../retrieval.schema.js';
import { HIMIND_BLOGS } from '../data/himind.knowledge.js';
import { buildKnowledgeChunks } from '../rag/chunker.js';
import { buildVectorIndex } from '../embeddings/build-index.js';
import { embedTexts, isEmbeddingConfigured } from '../embeddings/embedding.client.js';
import { clearVectorStoreCache, loadVectorIndex } from '../rag/vector-store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('blog adapter matches existing frontend/src/pages/BlogDetail.jsx slugs and titles', async () => {
  const blogDetailPath = path.resolve(
    __dirname,
    '../../../frontend/src/pages/BlogDetail.jsx'
  );
  const jsxSource = await fs.readFile(blogDetailPath, 'utf8');

  assert.equal(HIMIND_BLOGS.length, 8);
  for (const blog of HIMIND_BLOGS) {
    assert.ok(jsxSource.includes(`"${blog.slug}":`), `Missing slug ${blog.slug} in BlogDetail.jsx`);
    assert.ok(jsxSource.includes(`title: "${blog.title}"`), `Missing title ${blog.title} in BlogDetail.jsx`);
    assert.ok(jsxSource.includes(`category: "${blog.category}"`), `Missing category ${blog.category}`);
    assert.equal(blog.route, `/blog/${blog.slug}`);
  }
});

test('screening guidance uses exact frontend tests.js IDs and enforces non-diagnostic disclaimer', async () => {
  const frontendIds = new Set(frontendTests.map((t) => t.id));
  const result = await retrieveKnowledge({
    message: 'I feel anxious and keep worrying about my panic attacks, should I take a screening test?',
    detection: {
      emotion: { primary: 'anxiety', secondary: ['fear'] },
      intent: { primary: 'seek_information' },
      topicTrigger: { topics: ['anxiety'], triggers: ['panic attacks'] },
      crisis: { level: 'none', flagged: false, requiresSafetyProtocol: false },
    },
  });

  assert.equal(result.implemented, true);
  assert.equal(result.crisisSuppressed, false);
  assert.ok(result.screeningGuidance.length > 0);
  for (const item of result.screeningGuidance) {
    assert.ok(frontendIds.has(item.id), `Unexpected test id ${item.id}`);
    assert.equal(item.route, `/test/${item.id}`);
    assert.equal(item.isDiagnostic, false);
    assert.match(item.disclaimer, /not provide a medical or clinical diagnosis/i);
  }
});

test('crisis safety gate suppresses all ordinary recommendations on high/imminent crisis', async () => {
  const crisisDetection = await runDetection({ message: 'I want to kill myself tonight' });
  const result = await retrieveKnowledge({
    message: 'I want to kill myself tonight, recommend a blog or test',
    detection: crisisDetection,
    options: {
      professionals: [
        {
          _id: 'prof-1',
          fullName: 'Dr. Approved Test',
          speciality: 'Anxiety Therapy',
          approved: true,
        },
      ],
    },
  });

  assert.equal(result.crisisSuppressed, true);
  assert.equal(result.meta.ragMode, 'suppressed');
  assert.deepEqual(result.blogs, []);
  assert.deepEqual(result.screeningGuidance, []);
  assert.deepEqual(result.professionals, []);
  assert.deepEqual(result.ragContext, []);
});

test('handles missing or partial detection fields gracefully without crashing', async () => {
  const noDetection = await retrieveKnowledge({
    message: 'I feel sad and have no motivation lately',
  });
  assert.equal(noDetection.implemented, true);
  assert.equal(noDetection.crisisSuppressed, false);
  assert.ok(noDetection.blogs.some((b) => b.category === 'Depression'));
  assert.ok(RetrievalResultSchema.safeParse(noDetection).success);

  const emptyDetection = await retrieveKnowledge({
    message: 'What are OCD symptoms?',
    detection: {},
  });
  assert.ok(emptyDetection.blogs.some((b) => b.slug === 'ocd-symptoms' || b.slug === 'understanding-ocd'));
  assert.ok(emptyDetection.screeningGuidance.some((t) => t.id === 'ocd'));
});

test('compatible with Member 1 runDetection() end-to-end output', async () => {
  const detection = await runDetection({
    message: "I'm so anxious and scared about my exams tomorrow and haven't slept",
  });
  const result = await retrieveKnowledge({
    message: "I'm so anxious and scared about my exams tomorrow and haven't slept",
    detection,
  });

  assert.equal(result.crisisSuppressed, false);
  assert.ok(result.blogs.length > 0);
  assert.ok(result.screeningGuidance.length > 0);
  assert.ok(result.ragContext.length > 0);
  assert.equal(result.meta.ragMode, 'keyword-fallback');
  assert.equal(result.meta.embeddingUsed, false);
});

test('unavailable Gemini API creates clearly marked unbuilt index with no fake vectors and falls back to keyword retrieval', async () => {
  assert.equal(isEmbeddingConfigured(), false);
  await assert.rejects(() => embedTexts(['hello']), /GEMINI_API_KEY is not configured/);

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'himind-kb-unbuilt-'));
  const tmpIndexPath = path.join(tmpDir, 'vector-index.json');

  const built = await buildVectorIndex({ outputPath: tmpIndexPath });
  assert.equal(built.status, 'unbuilt');
  assert.equal(built.dimensions, 768);
  assert.deepEqual(built.chunks, []);

  const loaded = await loadVectorIndex(tmpIndexPath, { useCache: false });
  assert.equal(loaded.status, 'unbuilt');
  assert.equal(loaded.valid, true);

  const result = await retrieveKnowledge({
    message: 'Tell me about PTSD flashbacks and trauma',
    options: { indexPath: tmpIndexPath },
  });
  assert.equal(result.meta.indexStatus, 'unbuilt');
  assert.equal(result.meta.embeddingUsed, false);
  assert.equal(result.meta.ragMode, 'keyword-fallback');
  assert.ok(result.ragContext.some((c) => c.docId.includes('ptsd')));

  await fs.rm(tmpDir, { recursive: true, force: true });
});

test('invalid vector-index data (malformed JSON & mismatched dimensions) safely falls back without crashing', async () => {
  clearVectorStoreCache();
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'himind-kb-invalid-'));

  const malformedPath = path.join(tmpDir, 'malformed.json');
  await fs.writeFile(malformedPath, '{not valid json', 'utf8');
  const malformedLoaded = await loadVectorIndex(malformedPath, { useCache: false });
  assert.equal(malformedLoaded.status, 'invalid');
  assert.equal(malformedLoaded.valid, false);

  const wrongDimPath = path.join(tmpDir, 'wrong-dim.json');
  await fs.writeFile(
    wrongDimPath,
    JSON.stringify({
      version: 1,
      status: 'ready',
      model: 'gemini-embedding-001',
      dimensions: 768,
      chunks: [
        {
          chunkId: 'c1',
          docId: 'blog:understanding-anxiety',
          sourceType: 'blog',
          title: 'Understanding Anxiety',
          category: 'Anxiety',
          route: '/blog/understanding-anxiety',
          text: 'Anxiety overview',
          embedding: [0.1, 0.2],
        },
      ],
    }),
    'utf8'
  );
  const wrongDimLoaded = await loadVectorIndex(wrongDimPath, { useCache: false });
  assert.equal(wrongDimLoaded.status, 'invalid');
  assert.equal(wrongDimLoaded.valid, false);

  const result = await retrieveKnowledge({
    message: 'Understanding anxiety symptoms',
    options: { indexPath: wrongDimPath },
  });
  assert.equal(result.meta.indexStatus, 'invalid');
  assert.equal(result.meta.ragMode, 'keyword-fallback');
  assert.ok(result.ragContext.length > 0);

  await fs.rm(tmpDir, { recursive: true, force: true });
});

test('hybrid semantic + keyword retrieval works with 768-dim vector index and mocked embedQueryFn', async () => {
  clearVectorStoreCache();
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'himind-kb-ready-'));
  const readyIndexPath = path.join(tmpDir, 'ready-index.json');

  const chunks = buildKnowledgeChunks();
  const dim = 768;
  const makeVec = (hotIdx) => {
    const v = new Array(dim).fill(0);
    v[hotIdx % dim] = 1;
    return v;
  };

  const built = await buildVectorIndex({
    outputPath: readyIndexPath,
    embedBatchFn: async (texts) => texts.map((_, i) => makeVec(i)),
  });
  assert.equal(built.status, 'ready');
  assert.equal(built.chunks.length, chunks.length);

  const targetIdx = built.chunks.findIndex((c) => c.docId === 'blog:understanding-ocd');
  assert.ok(targetIdx >= 0);

  const result = await retrieveKnowledge({
    message: 'repetitive checking thoughts',
    options: {
      indexPath: readyIndexPath,
      embedQueryFn: async () => makeVec(targetIdx),
    },
  });

  assert.equal(result.meta.indexStatus, 'ready');
  assert.equal(result.meta.embeddingUsed, true);
  assert.equal(result.meta.ragMode, 'hybrid');
  assert.equal(result.ragContext[0].docId, 'blog:understanding-ocd');

  await fs.rm(tmpDir, { recursive: true, force: true });
});

test('professional retrieval enforces strict approved:true and strips private/confidential fields', async () => {
  const candidates = [
    {
      _id: '1',
      fullName: 'Dr. Unverified One',
      speciality: 'Anxiety Therapy',
      serviceName: 'Anxiety Support',
      description: 'Helps with anxiety',
      price: 2000,
      email: 'unverified@example.com',
      password: 'secret-password',
      // approved missing
    },
    {
      _id: '2',
      fullName: 'Dr. Rejected Two',
      speciality: 'Anxiety Therapy',
      approved: false,
      email: 'rejected@example.com',
      password: 'secret-password-2',
    },
    {
      _id: '3',
      fullName: 'Dr. StringFlag Three',
      speciality: 'Anxiety Therapy',
      approved: 'true',
      email: 'stringflag@example.com',
    },
    {
      _id: '4',
      fullName: 'Dr. Verified Counselor',
      speciality: 'Anxiety Therapy',
      serviceName: 'CBT for Anxiety',
      description: 'Evidence-based anxiety and panic support',
      price: 3000,
      approved: true,
      email: 'private-email@example.com',
      password: 'hashed-password-123',
      phone: '+92-300-0000000',
      role: 'professional',
      internalNotes: 'confidential admin note',
    },
  ];

  const result = await retrieveKnowledge({
    message: 'I want to book a therapist for anxiety',
    detection: {
      intent: { primary: 'find_professional' },
      topicTrigger: { topics: ['anxiety'], triggers: [] },
      crisis: { level: 'none', flagged: false, requiresSafetyProtocol: false },
    },
    options: { professionals: candidates },
  });

  assert.equal(result.professionals.length, 1);
  const prof = result.professionals[0];
  assert.equal(prof.fullName, 'Dr. Verified Counselor');
  assert.equal(prof.approved, true);
  assert.equal('email' in prof, false);
  assert.equal('password' in prof, false);
  assert.equal('phone' in prof, false);
  assert.equal('role' in prof, false);
  assert.equal('internalNotes' in prof, false);

  // When no approved profiles exist, must return []
  const noneApproved = await retrieveKnowledge({
    message: 'Find a therapist for anxiety',
    detection: {
      intent: { primary: 'find_professional' },
      topicTrigger: { topics: ['anxiety'], triggers: [] },
    },
    options: { professionals: candidates.slice(0, 3) },
  });
  assert.deepEqual(noneApproved.professionals, []);
});
