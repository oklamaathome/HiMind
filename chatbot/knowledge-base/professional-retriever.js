import { normalizeText, toRegex } from '../shared/utils/text.js';
import { tokenizeQuery } from './rag/retriever.js';

const TOPIC_SPECIALITY_TERMS = {
  anxiety: ['anxiety', 'panic', 'cbt', 'stress'],
  depression_related: ['depression', 'mood', 'cbt'],
  sleep: ['stress', 'anxiety', 'depression', 'sleep'],
  relationships: ['relationship', 'couples', 'family'],
  academic_stress: ['stress', 'anxiety', 'cbt', 'burnout'],
  work_stress: ['stress', 'burnout', 'cbt'],
  self_esteem: ['depression', 'cbt', 'counseling'],
  loneliness: ['depression', 'relationship', 'support'],
  grief: ['trauma', 'ptsd', 'grief'],
  family_problems: ['family', 'couples', 'relationship'],
  financial_stress: ['stress', 'anxiety'],
};

/**
 * Strict public-field projection. Never includes email, password, role, or private fields.
 */
function sanitizeApprovedProfile(raw) {
  if (!raw || raw.approved !== true) {
    return null;
  }

  const fullName = String(raw.fullName ?? raw.name ?? '').trim();
  const speciality = String(raw.speciality ?? '').trim();
  if (!fullName || !speciality) {
    return null;
  }

  const id = String(raw._id ?? raw.id ?? `${fullName}-${speciality}`).trim();
  const serviceName = typeof raw.serviceName === 'string' && raw.serviceName.trim() ? raw.serviceName.trim() : undefined;
  const description = typeof raw.description === 'string' && raw.description.trim() ? raw.description.trim() : undefined;
  const price = typeof raw.price === 'number' && Number.isFinite(raw.price) && raw.price >= 0 ? raw.price : undefined;

  return {
    id,
    fullName,
    speciality,
    ...(serviceName ? { serviceName } : {}),
    ...(description ? { description } : {}),
    ...(price !== undefined ? { price } : {}),
    approved: true,
  };
}

/**
 * Guarded read-only MongoDB lookup used only when running inside the backend runtime
 * with an active Mongoose connection. Returns `[]` if Mongoose is unavailable.
 */
async function queryApprovedFromMongoose() {
  try {
    const { default: mongoose } = await import('mongoose');
    if (mongoose?.connection?.readyState !== 1) return [];

    const records = [];
    const ServiceModel = mongoose.models?.Service;
    if (ServiceModel) {
      const services = await ServiceModel.find({ approved: true })
        .select('_id fullName speciality serviceName description price approved')
        .lean();
      records.push(...services);
    }

    const ProfessionalModel = mongoose.models?.Professional;
    if (ProfessionalModel) {
      const profs = await ProfessionalModel.find({ approved: true })
        .select('_id name fullName speciality serviceName description price approved')
        .lean();
      records.push(...profs);
    }

    return records;
  } catch {
    return [];
  }
}

/**
 * Responsibility 3 — Professional Information
 * Returns ONLY records explicitly marked `approved: true`, with private fields stripped.
 * If no approved profiles exist, safely returns `[]`.
 */
export async function retrieveApprovedProfessionals({
  message = '',
  intentPrimary = 'unknown',
  intentSecondary = [],
  topics = [],
  triggers = [],
  maxProfessionals = 3,
  professionals,
  fetchApprovedProfessionals,
} = {}) {
  let rawCandidates = [];

  if (typeof fetchApprovedProfessionals === 'function') {
    rawCandidates = (await fetchApprovedProfessionals({ message, topics })) ?? [];
  } else if (Array.isArray(professionals)) {
    rawCandidates = professionals;
  } else {
    rawCandidates = await queryApprovedFromMongoose();
  }

  // Enforce strict `approved: true` and strip all private/confidential fields
  const approvedProfiles = rawCandidates.map(sanitizeApprovedProfile).filter(Boolean);
  if (approvedProfiles.length === 0) {
    return [];
  }

  const queryText = [message, ...triggers].filter(Boolean).join(' ').trim();
  const queryTokens = tokenizeQuery(queryText);
  const topicTerms = [
    ...new Set(topics.flatMap((t) => TOPIC_SPECIALITY_TERMS[t] ?? [])),
  ];

  const seekingProfessional =
    intentPrimary === 'find_professional' ||
    intentSecondary.includes('find_professional');

  const scored = approvedProfiles.map((prof) => {
    const searchable = normalizeText(
      `${prof.fullName} ${prof.speciality} ${prof.serviceName ?? ''} ${prof.description ?? ''}`
    );

    let keywordMatches = 0;
    for (const token of queryTokens) {
      if (toRegex(`${token}*`).test(searchable)) keywordMatches += 1;
    }
    const keywordScore = queryTokens.length
      ? Math.min(1, keywordMatches / Math.max(1, Math.min(queryTokens.length, 3)))
      : 0;

    let topicMatches = 0;
    for (const term of topicTerms) {
      if (toRegex(`${term}*`).test(searchable)) topicMatches += 1;
    }
    const topicScore = topicTerms.length
      ? Math.min(1, topicMatches / Math.max(1, Math.min(topicTerms.length, 2)))
      : 0;

    const score = Number(
      Math.min(1, 0.55 * topicScore + 0.45 * keywordScore).toFixed(4)
    );

    const reasons = [];
    if (topicMatches > 0) reasons.push(`speciality aligns with detected topic`);
    if (keywordMatches > 0) reasons.push(`matches query keywords`);
    if (reasons.length === 0 && seekingProfessional) reasons.push(`approved HiMind professional`);

    return {
      ...prof,
      matchReason: reasons.join('; ') || 'approved public profile',
      score: seekingProfessional ? Math.max(score, 0.25) : score,
    };
  });

  const minThreshold = seekingProfessional ? 0.2 : 0.25;
  return scored
    .filter((p) => p.score >= minThreshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxProfessionals);
}
