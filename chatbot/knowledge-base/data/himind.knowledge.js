import frontendTests from '../../../frontend/src/tests/data/tests.js';
import { HIMIND_RAW_BLOGS } from './blog.adapter.js';

/**
 * Retrieval metadata for existing HiMind blogs (keyed by exact BlogDetail.jsx slug).
 * Uses Member 1 TOPICS and EMOTIONS labels from `detection.constants.js`.
 */
const BLOG_METADATA = {
  'understanding-anxiety': {
    topics: ['anxiety', 'academic_stress', 'work_stress'],
    emotions: ['anxiety', 'fear', 'overwhelm', 'confusion'],
    keywords: ['anxiety', 'gad', 'gad-7', 'worry', 'nervous', 'panic', 'social anxiety', 'phobias'],
  },
  'anxiety-symptoms': {
    topics: ['anxiety', 'academic_stress', 'work_stress', 'sleep'],
    emotions: ['anxiety', 'fear', 'overwhelm', 'frustration'],
    keywords: ['heartbeat', 'sweating', 'trembling', 'dizziness', 'overthinking', 'restlessness', 'fatigue', 'concentrating'],
  },
  'understanding-depression': {
    topics: ['depression_related', 'sleep', 'self_esteem', 'loneliness', 'grief'],
    emotions: ['sadness', 'hopelessness', 'loneliness', 'disappointment'],
    keywords: ['depression', 'mood disorder', 'persistent sadness', 'motivation', 'appetite', 'energy'],
  },
  'depression-symptoms': {
    topics: ['depression_related', 'sleep', 'self_esteem', 'academic_stress', 'work_stress'],
    emotions: ['sadness', 'hopelessness', 'overwhelm', 'guilt'],
    keywords: ['emptiness', 'fatigue', 'sleep disturbances', 'appetite', 'low energy', 'memory', 'negative thinking'],
  },
  'understanding-ocd': {
    topics: ['anxiety', 'other'],
    emotions: ['anxiety', 'fear', 'frustration', 'guilt', 'shame'],
    keywords: ['ocd', 'obsessive compulsive', 'obsessions', 'compulsions', 'intrusive thoughts', 'checking', 'contamination', 'symmetry'],
  },
  'ocd-symptoms': {
    topics: ['anxiety', 'other'],
    emotions: ['anxiety', 'frustration', 'overwhelm', 'fear'],
    keywords: ['ocd', 'obsessions', 'compulsions', 'checking', 'cleaning', 'counting', 'intrusive thoughts', 'repetitive'],
  },
  'understanding-ptsd': {
    topics: ['grief', 'anxiety', 'sleep', 'relationships'],
    emotions: ['fear', 'anxiety', 'sadness', 'anger', 'loneliness'],
    keywords: ['ptsd', 'trauma', 'traumatic', 'flashbacks', 'nightmares', 'emotional numbness', 'triggers'],
  },
  'ptsd-symptoms': {
    topics: ['grief', 'anxiety', 'sleep', 'loneliness', 'relationships'],
    emotions: ['fear', 'anger', 'guilt', 'sadness', 'anxiety'],
    keywords: ['ptsd', 'trauma', 'flashbacks', 'nightmares', 'intrusive memories', 'avoidance', 'isolation', 'trust'],
  },
};

/**
 * Retrieval metadata for existing HiMind screening tests (keyed by exact tests.js `id`).
 */
const TEST_METADATA = {
  depression: {
    category: 'Depression',
    topics: ['depression_related', 'sleep', 'loneliness', 'grief'],
    emotions: ['sadness', 'hopelessness', 'disappointment'],
    keywords: ['depression', 'sad', 'lost interest', 'tired', 'concentrate', 'hopeless'],
  },
  anxiety: {
    category: 'Anxiety',
    topics: ['anxiety', 'academic_stress', 'work_stress', 'relationships', 'family_problems', 'financial_stress'],
    emotions: ['anxiety', 'fear', 'overwhelm'],
    keywords: ['anxiety', 'worry', 'nervous', 'overthink', 'relax', 'fear'],
  },
  adhd: {
    category: 'Focus & Attention',
    topics: ['academic_stress', 'work_stress', 'other'],
    emotions: ['frustration', 'confusion', 'overwhelm'],
    keywords: ['adhd', 'focus', 'attention', 'distracted', 'forget', 'procrastinate', 'organizing', 'restless'],
  },
  ocd: {
    category: 'OCD',
    topics: ['anxiety', 'other'],
    emotions: ['anxiety', 'fear', 'frustration', 'guilt'],
    keywords: ['ocd', 'intrusive thoughts', 'repetitive', 'checking', 'cleaning', 'just right'],
  },
  ptsd: {
    category: 'PTSD & Trauma',
    topics: ['grief', 'sleep', 'anxiety', 'relationships'],
    emotions: ['fear', 'anger', 'sadness', 'anxiety'],
    keywords: ['ptsd', 'trauma', 'nightmares', 'on edge', 'numb', 'triggers', 'trust'],
  },
  burnout: {
    category: 'Burnout & Stress',
    topics: ['work_stress', 'academic_stress', 'sleep', 'financial_stress'],
    emotions: ['overwhelm', 'frustration', 'sadness', 'disappointment'],
    keywords: ['burnout', 'exhaustion', 'drained', 'motivated', 'overwhelming', 'exhausted', 'work', 'studies'],
  },
  high_functioning_depression: {
    category: 'Depression',
    topics: ['depression_related', 'self_esteem', 'loneliness', 'work_stress'],
    emotions: ['sadness', 'loneliness', 'guilt', 'shame'],
    keywords: ['high functioning depression', 'hidden sadness', 'empty', 'hide emotions', 'disconnected', 'functioning'],
  },
  panic_disorder: {
    category: 'Anxiety & Panic',
    topics: ['anxiety', 'academic_stress', 'work_stress'],
    emotions: ['fear', 'anxiety', 'overwhelm'],
    keywords: ['panic', 'panic attack', 'heart races', 'shortness of breath', 'dizzy', 'losing control'],
  },
  autism: {
    category: 'Social & Sensory',
    topics: ['loneliness', 'relationships', 'other'],
    emotions: ['overwhelm', 'anxiety', 'confusion'],
    keywords: ['autism', 'social interactions', 'routines', 'sensory', 'loud sounds', 'social cues', 'crowded'],
  },
};

export const HIMIND_BLOGS = Object.entries(HIMIND_RAW_BLOGS).map(([slug, blog]) => {
  const meta = BLOG_METADATA[slug] ?? { topics: [], emotions: [], keywords: [] };
  const firstParagraph = blog.intro.split(/\r?\n\r?\n/)[0]?.trim() || blog.intro;
  return {
    slug,
    title: blog.title,
    category: blog.category,
    route: `/blog/${slug}`,
    intro: blog.intro,
    excerpt: firstParagraph,
    sections: blog.sections,
    topics: meta.topics,
    emotions: meta.emotions,
    keywords: meta.keywords,
  };
});

export const HIMIND_SCREENING_TESTS = frontendTests.map((test) => {
  const meta = TEST_METADATA[test.id] ?? {
    category: 'Mental Health',
    topics: [],
    emotions: [],
    keywords: [],
  };
  const questionTexts = (test.questions || [])
    .map((q) => q.text || q.q || '')
    .filter(Boolean);

  return {
    id: test.id,
    title: test.title,
    description: test.description,
    category: meta.category,
    questionCount: Array.isArray(test.questions) ? test.questions.length : 0,
    questionTexts,
    route: `/test/${test.id}`,
    topics: meta.topics,
    emotions: meta.emotions,
    keywords: meta.keywords,
  };
});

/**
 * Grounded platform & wellness information derived strictly from existing frontend pages
 * (Professionals.jsx FAQs, BookSession.jsx, BookConsultation.jsx, Dashboard.jsx).
 */
export const HIMIND_PLATFORM_DOCS = [
  {
    id: 'platform-sessions-and-consultations',
    title: 'Booking Therapy Sessions and Consultations on HiMind',
    category: 'Platform Support',
    route: '/professionals',
    topics: ['anxiety', 'depression_related', 'relationships', 'work_stress', 'academic_stress'],
    emotions: ['sadness', 'anxiety', 'overwhelm', 'fear'],
    sections: [
      {
        heading: 'How Online Sessions Work',
        text: 'You can browse therapy services on the Professionals page (/professionals), then book a multi-day therapy session (/book-session) or a consultation (/book-consultation) after logging in. Supported therapy types include CBT Therapy, Trauma Therapy, Anxiety Therapy, Depression Therapy, Stress Management, and Relationship Therapy.',
      },
      {
        heading: 'Confidentiality and Payments',
        text: 'HiMind consultations are private and confidential. Available payment methods shown in booking forms include Easypaisa, JazzCash, Credit / Debit Card, and Bank Transfer.',
      },
    ],
  },
  {
    id: 'platform-relaxation-exercises',
    title: 'HiMind Relaxation & Grounding Exercises',
    category: 'Self-Care Exercises',
    route: '/dashboard',
    topics: ['anxiety', 'sleep', 'work_stress', 'academic_stress'],
    emotions: ['anxiety', 'overwhelm', 'fear', 'frustration'],
    sections: [
      {
        heading: 'Guided Wellness Activities on Dashboard',
        text: 'Logged-in users can access guided exercises on their Dashboard (/dashboard): Breathing Reset (2 min slow breathing exercise to calm stress and anxiety), Mindful Walking (5 min gentle walking meditation), Grounding Exercise (3 min 5-4-3 sensory grounding), and Sleep Relaxation (4 min muscle relaxation before sleep), alongside Mood Journal and Calming Sounds.',
      },
    ],
  },
  {
    id: 'platform-self-assessments',
    title: 'HiMind Mental Health Self-Assessments Overview',
    category: 'Screening Tests',
    route: '/test',
    topics: ['anxiety', 'depression_related', 'work_stress', 'academic_stress'],
    emotions: ['sadness', 'anxiety', 'confusion', 'overwhelm'],
    sections: [
      {
        heading: 'Available Self-Assessments (Non-Diagnostic)',
        text: 'HiMind provides 9 self-assessment questionnaires on /test covering Depression, Anxiety, ADHD, OCD, PTSD, Burnout, High-Functioning Depression, Panic Disorder, and Autism traits. These assessments offer informational well-being insights and are not a medical diagnosis.',
      },
    ],
  },
];
