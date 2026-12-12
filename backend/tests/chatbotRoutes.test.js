import { test } from 'node:test';
import assert from 'node:assert/strict';

delete process.env.GEMINI_API_KEY;

const { default: chatbotRoutes } = await import('../routes/chatbotRoutes.js');

function invokeRouter({ method, url, body = {}, query = {} }) {
  return new Promise((resolve, reject) => {
    const req = {
      method,
      url,
      originalUrl: `/api/chatbot${url}`,
      path: url,
      headers: { 'content-type': 'application/json' },
      body,
      query,
    };

    const res = {
      statusCode: 200,
      headers: {},
      setHeader(name, value) {
        this.headers[name.toLowerCase()] = value;
      },
      getHeader(name) {
        return this.headers[name.toLowerCase()];
      },
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        resolve({ status: this.statusCode, body: payload });
        return this;
      },
      send(payload) {
        resolve({ status: this.statusCode, body: payload });
        return this;
      },
    };

    chatbotRoutes(req, res, (err) => {
      if (err) reject(err);
      else resolve({ status: 404, body: { success: false, message: 'Not found' } });
    });
  });
}

test('POST /api/chatbot/detect rejects empty message with 400', async () => {
  const res = await invokeRouter({
    method: 'POST',
    url: '/detect',
    body: { message: '   ' },
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});

test('POST /api/chatbot/detect returns Member 1 detection signals for English input', async () => {
  const now = new Date();
  const res = await invokeRouter({
    method: 'POST',
    url: '/detect',
    body: {
      message: "I'm so anxious and scared about my exams tomorrow",
      consent: { trackConcerns: true },
      history: [
        { topics: ['academic_stress'], createdAt: new Date(now.getTime() - 86_400_000).toISOString() },
        { topics: ['academic_stress'], createdAt: new Date(now.getTime() - 2 * 86_400_000).toISOString() },
      ],
    },
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.safetyProtocol, null);
  assert.equal(res.body.detection.emotion.primary, 'fear');
  assert.ok(res.body.detection.topicTrigger.topics.includes('academic_stress'));
  assert.equal(res.body.detection.repeatedConcern.enabled, true);
  assert.equal(res.body.detection.repeatedConcern.hasRecurring, true);
  assert.equal(res.body.detection.repeatedConcern.concerns[0].topic, 'academic_stress');
});

test('POST /api/chatbot/detect returns crisis-shortcut and fixed safetyProtocol on crisis message', async () => {
  const res = await invokeRouter({
    method: 'POST',
    url: '/detect',
    body: {
      message: 'I want to kill myself tonight',
    },
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.detection.meta.mode, 'crisis-shortcut');
  assert.equal(res.body.detection.crisis.requiresSafetyProtocol, true);
  assert.ok(res.body.safetyProtocol?.title);
  assert.ok(Array.isArray(res.body.safetyProtocol?.guidance));
});

test('GET /api/chatbot/consent returns false when userEmail is omitted', async () => {
  const res = await invokeRouter({
    method: 'GET',
    url: '/consent',
    query: {},
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.trackConcerns, false);
});
