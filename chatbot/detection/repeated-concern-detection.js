import { REPEATED_WINDOW_DAYS, REPEATED_MIN_OCCURRENCES } from '../shared/constants/detection.constants.js';

function computeTrend(recentCount, olderCount) {
  if (olderCount === 0 && recentCount > 0) return 'new';
  if (recentCount > olderCount) return 'increasing';
  if (recentCount < olderCount) return 'decreasing';
  return 'stable';
}

function summarizeSeries(items, { minOccurrences, windowDays, midpoint }) {
  const counts = new Map();
  const recentCounts = new Map();
  const olderCounts = new Map();

  for (const { key, timestamp } of items) {
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (timestamp >= midpoint) {
      recentCounts.set(key, (recentCounts.get(key) ?? 0) + 1);
    } else {
      olderCounts.set(key, (olderCounts.get(key) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .filter(([, count]) => count >= minOccurrences)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      key,
      count,
      windowDays,
      trend: computeTrend(recentCounts.get(key) ?? 0, olderCounts.get(key) ?? 0),
    }));
}

/**
 * Pure function: tracks recurring topics AND emotional concerns across consented history.
 * - `consent` must be explicitly `true` or nothing is analysed (`enabled: false`).
 * - Never makes clinical assumptions based on recurring patterns.
 */
export function detectRepeatedConcerns({
  currentTopics = [],
  currentEmotions = [],
  history = [],
  consent = false,
  windowDays = REPEATED_WINDOW_DAYS,
  minOccurrences = REPEATED_MIN_OCCURRENCES,
  now = new Date(),
} = {}) {
  const note = 'Non-clinical pattern summary across consented messages.';
  if (!consent) {
    return { enabled: false, hasRecurring: false, note, concerns: [], emotionConcerns: [] };
  }

  const nowMs = new Date(now).getTime();
  const cutoff = nowMs - windowDays * 86_400_000;
  const midpoint = nowMs - (windowDays / 2) * 86_400_000;

  const topicEntries = [];
  const emotionEntries = [];

  for (const entry of history) {
    const ts = new Date(entry.createdAt).getTime();
    if (Number.isNaN(ts) || ts < cutoff) continue;

    for (const topic of new Set(entry.topics ?? [])) {
      if (topic && topic !== 'other' && topic !== 'unknown') {
        topicEntries.push({ key: topic, timestamp: ts });
      }
    }
    for (const emotion of new Set(entry.emotions ?? [])) {
      if (emotion && emotion !== 'neutral' && emotion !== 'unknown') {
        emotionEntries.push({ key: emotion, timestamp: ts });
      }
    }
  }

  for (const topic of new Set(currentTopics)) {
    if (topic && topic !== 'other' && topic !== 'unknown') {
      topicEntries.push({ key: topic, timestamp: nowMs });
    }
  }
  for (const emotion of new Set(currentEmotions)) {
    if (emotion && emotion !== 'neutral' && emotion !== 'unknown') {
      emotionEntries.push({ key: emotion, timestamp: nowMs });
    }
  }

  const concerns = summarizeSeries(topicEntries, { minOccurrences, windowDays, midpoint }).map(
    ({ key, count, windowDays: wd, trend }) => ({ topic: key, count, windowDays: wd, trend })
  );

  const emotionConcerns = summarizeSeries(emotionEntries, { minOccurrences, windowDays, midpoint }).map(
    ({ key, count, windowDays: wd, trend }) => ({ emotion: key, count, windowDays: wd, trend })
  );

  return {
    enabled: true,
    hasRecurring: concerns.length > 0 || emotionConcerns.length > 0,
    note,
    concerns,
    emotionConcerns,
  };
}
