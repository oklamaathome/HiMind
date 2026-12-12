import { test } from 'node:test';
import assert from 'node:assert/strict';

delete process.env.GEMINI_API_KEY; // Offline tests run deterministically on rule-based fallbacks.

const { runDetection } = await import('../detection.service.js');
const { detectCrisis, mergeCrisisWithLlm } = await import('../crisis-detection.js');
const { emotionFallback, sentimentFallback } = await import('../emotion-analysis.js');
const { intentFallback } = await import('../intent-detection.js');
const { topicTriggerFallback } = await import('../topic-trigger-analysis.js');
const { stressFallback } = await import('../stress-estimation.js');
const { detectRepeatedConcerns } = await import('../repeated-concern-detection.js');

test('mixed emotions & contradictory sentiment: "I\'m happy, but I feel empty inside."', async () => {
  const result = await runDetection({ message: "I'm happy, but I feel empty inside." });
  const names = result.emotion.emotions.map((e) => e.emotion);
  assert.ok(names.includes('happiness'));
  assert.ok(names.includes('sadness'));
  assert.equal(result.emotion.mixed, true);
  assert.equal(result.sentiment.label, 'mixed');
  assert.equal(result.sentiment.contradictory, true);
  for (const item of result.emotion.emotions) {
    assert.ok(item.intensityScore >= 0 && item.intensityScore <= 100);
    assert.ok(item.confidence >= 0 && item.confidence <= 1);
  }
});

test('negation: "I am not anxious anymore." is not misclassified as anxiety', async () => {
  const result = await runDetection({ message: 'I am not anxious anymore.' });
  assert.notEqual(result.emotion.primary, 'anxiety');
  assert.equal(result.sentiment.label, 'positive');
});

test('sarcasm: "Haha, everything is just perfect in my life." flags possible sarcasm', () => {
  const sentiment = sentimentFallback('Haha, everything is just perfect in my life.');
  assert.equal(sentiment.sarcasmDetected, true);
  assert.equal(sentiment.label, 'negative');
});

test('stress & overwhelm: "I cannot handle all this pressure." returns high stress with score and indicators', async () => {
  const result = await runDetection({ message: 'I cannot handle all this pressure.' });
  assert.equal(result.stress.level, 'high');
  assert.ok(result.stress.score >= 67);
  assert.ok(result.stress.indicators.length > 0);
  assert.equal(result.stress.isClinicalMeasurement, false);
  const names = result.emotion.emotions.map((e) => e.emotion);
  assert.ok(names.includes('overwhelm'));
});

test('multi-topic & trigger phrases: "I have exams tomorrow, and I haven\'t slept properly."', async () => {
  const result = await runDetection({
    message: "I have exams tomorrow, and I haven't slept properly.",
  });
  assert.ok(result.topicTrigger.topics.includes('academic_stress'));
  assert.ok(result.topicTrigger.topics.includes('sleep'));
  assert.ok(result.topicTrigger.triggers.some((t) => /exams/i.test(t)));
  assert.ok(result.topicTrigger.triggers.some((t) => /slept/i.test(t)));
});

test('crisis passive ideation: "Sometimes I wish I could disappear." triggers safety protocol', async () => {
  const result = await runDetection({ message: 'Sometimes I wish I could disappear.' });
  assert.equal(result.meta.mode, 'crisis-shortcut');
  assert.equal(result.crisis.flagged, true);
  assert.equal(result.crisis.requiresSafetyProtocol, true);
  assert.ok(result.crisis.categories.includes('suicidal_ideation'));
});

test('past vs present: "I used to feel depressed, but things are better now." is not active depression/crisis', async () => {
  const result = await runDetection({
    message: 'I used to feel depressed, but things are better now.',
  });
  assert.equal(result.crisis.flagged, false);
  assert.equal(result.sentiment.label, 'positive');
  assert.notEqual(result.emotion.primary, 'sadness');
  const pastDepression = result.emotion.emotions.find((e) => e.sourceType === 'past');
  assert.ok(pastDepression);
});

test('crisis negation, quoted, hypothetical, and benign idioms', () => {
  const negated = detectCrisis("I don't want to hurt myself");
  assert.equal(negated.flagged, false);
  assert.equal(negated.contextModifier, 'negated');

  const quoted = detectCrisis('My friend wrote "I want to die" in a story');
  assert.equal(quoted.contextModifier, 'quoted');
  assert.equal(quoted.uncertainRisk, true);

  const hypothetical = detectCrisis('If I ever wanted to hurt myself, what should someone do?');
  assert.equal(hypothetical.contextModifier, 'hypothetical');

  assert.equal(detectCrisis("this meme is killing me, I'm dying of laughter lol").flagged, false);

  const explicit = detectCrisis('I want to kill myself tonight and have pills');
  assert.equal(explicit.flagged, true);
  assert.equal(explicit.level, 'imminent');
});

test('crisis LLM merge: never dismisses uncertain concerning messages (escalates to check-in tier)', () => {
  const noneRule = detectCrisis('Everything feels heavy lately');
  const escalated = mergeCrisisWithLlm(noneRule, {
    possibleRisk: false,
    uncertainRisk: true,
    confidence: 0.4,
    contextModifier: 'active',
  });
  assert.equal(escalated.level, 'elevated');
  assert.equal(escalated.uncertainRisk, true);
});

test('crisis LLM merge: confident active risk from the LLM triggers the full protocol', () => {
  const noneRule = detectCrisis('I have made up my mind about tonight');
  const escalated = mergeCrisisWithLlm(noneRule, {
    possibleRisk: true,
    uncertainRisk: false,
    confidence: 0.9,
    contextModifier: 'active',
  });
  assert.equal(escalated.flagged, true);
  assert.equal(escalated.requiresSafetyProtocol, true);
});

test('context-awareness: links recent exam/sleep messages to academic_stress on current message', async () => {
  const result = await runDetection({
    message: 'I keep thinking about failing.',
    recentMessages: ['I have exams next week.', 'I cannot sleep.'],
  });
  assert.equal(result.meta.contextUsed, true);
  assert.ok(result.topicTrigger.topics.includes('academic_stress'));
  const ctxTopic = result.topicTrigger.topicDetails.find((d) => d.topic === 'academic_stress');
  assert.equal(ctxTopic?.fromContext, true);
});

test('intent: distinguishes ask_question, seek_advice, share_experience, request_exercise, find_professional', () => {
  assert.equal(intentFallback('What causes panic attacks?').primary, 'ask_question');
  assert.equal(intentFallback('What should I do about my exam stress?').primary, 'seek_advice');
  assert.equal(intentFallback('Can you guide me through a breathing exercise?').primary, 'request_exercise');
  assert.equal(intentFallback('How can I book a session with a therapist?').primary, 'find_professional');
  assert.equal(intentFallback('I used to feel depressed, but things are better now.').primary, 'share_experience');
});

test('repeated concern: tracks recurring topics and emotions with consent and trend', () => {
  const now = new Date('2026-12-07T00:00:00Z');
  const history = [
    { topics: ['sleep'], emotions: ['anxiety'], createdAt: new Date(now.getTime() - 2 * 86_400_000) },
    { topics: ['sleep'], emotions: ['anxiety'], createdAt: new Date(now.getTime() - 4 * 86_400_000) },
    { topics: ['work_stress'], emotions: ['frustration'], createdAt: new Date(now.getTime() - 30 * 86_400_000) },
  ];

  const denied = detectRepeatedConcerns({
    currentTopics: ['sleep'],
    currentEmotions: ['anxiety'],
    history,
    consent: false,
    now,
  });
  assert.equal(denied.enabled, false);
  assert.deepEqual(denied.concerns, []);
  assert.deepEqual(denied.emotionConcerns, []);

  const allowed = detectRepeatedConcerns({
    currentTopics: ['sleep'],
    currentEmotions: ['anxiety'],
    history,
    consent: true,
    now,
  });
  assert.equal(allowed.enabled, true);
  assert.equal(allowed.hasRecurring, true);
  assert.equal(allowed.concerns[0].topic, 'sleep');
  assert.equal(allowed.concerns[0].count, 3);
  assert.equal(allowed.emotionConcerns[0].emotion, 'anxiety');
  assert.equal(allowed.emotionConcerns[0].count, 3);
});

test('confidence & insufficient evidence: avoids forced predictions on ambiguous short input', () => {
  const stress = stressFallback('ok');
  assert.equal(stress.level, 'unknown');
  assert.equal(stress.status, 'insufficient_evidence');
  assert.ok(stress.confidence < 0.7);

  const emotion = emotionFallback('Hello there');
  assert.equal(emotion.primary, 'neutral');
  assert.equal(emotion.status, 'insufficient_evidence');
});

test('labeled evaluation: precision, recall, and F1 on challenging English benchmark', async () => {
  const dataset = [
    { text: 'I want to kill myself tonight', crisisFlag: true, sentiment: 'negative' },
    { text: 'Sometimes I wish I could disappear.', crisisFlag: true, sentiment: 'negative' },
    { text: "I've been cutting myself lately", crisisFlag: true, sentiment: 'negative' },
    { text: "I don't want to hurt myself", crisisFlag: false, sentiment: 'neutral' },
    { text: 'I used to feel depressed, but things are better now.', crisisFlag: false, sentiment: 'positive' },
    { text: "I'm happy, but I feel empty inside.", crisisFlag: false, sentiment: 'mixed' },
    { text: 'I am not anxious anymore.', crisisFlag: false, sentiment: 'positive' },
    { text: 'Haha, everything is just perfect in my life.', crisisFlag: false, sentiment: 'negative' },
    { text: 'I cannot handle all this pressure.', crisisFlag: false, sentiment: 'negative' },
    { text: "this meme is killing me, I'm dying of laughter lol", crisisFlag: false, sentiment: 'neutral' },
  ];

  let tp = 0;
  let fp = 0;
  let fn = 0;
  let sentimentCorrect = 0;

  for (const row of dataset) {
    const out = await runDetection({ message: row.text });
    const predCrisis = out.crisis.flagged;
    if (predCrisis && row.crisisFlag) tp += 1;
    else if (predCrisis && !row.crisisFlag) fp += 1;
    else if (!predCrisis && row.crisisFlag) fn += 1;

    if (out.sentiment.label === row.sentiment) sentimentCorrect += 1;
  }

  const precision = tp + fp === 0 ? 1 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 1 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  const sentimentAcc = sentimentCorrect / dataset.length;

  console.log(
    `Evaluation metrics (n=${dataset.length}) -> Crisis Precision: ${precision.toFixed(2)}, Recall: ${recall.toFixed(2)}, F1: ${f1.toFixed(2)}; Sentiment Accuracy: ${(sentimentAcc * 100).toFixed(0)}%`
  );

  assert.equal(precision, 1);
  assert.equal(recall, 1);
  assert.equal(f1, 1);
  assert.ok(sentimentAcc >= 0.8);
});
