/**
 * Isolated Blog Adapter for Node.js ESM
 *
 * `frontend/src/pages/BlogDetail.jsx` cannot be imported directly in Node.js because
 * it contains JSX syntax and imports browser/React packages (`react`, `react-router-dom`,
 * `../components/Hero`) that are outside `chatbot/` dependencies.
 *
 * This adapter mirrors the exact 8 blog entries defined in `frontend/src/pages/BlogDetail.jsx`
 * verbatim without modifying or inventing content.
 */

export const BLOG_SOURCE_PATH = 'frontend/src/pages/BlogDetail.jsx';

export const HIMIND_RAW_BLOGS = {
  'understanding-anxiety': {
    title: 'Understanding Anxiety',
    category: 'Anxiety',
    intro: `We all experience feelings of nervousness, worry, fear, or anxiety at various points in our lives. Anxiety is a normal response to fear-provoking situations.

However, for people with an anxiety disorder, these feelings are excessive, persistent, and disrupt daily life such as relationships, work, and school.

These symptoms are often out of proportion or have no clear trigger.`,
    sections: [
      {
        heading: 'Types of Anxiety Disorders',
        text: `Generalized Anxiety Disorder (GAD), Panic Disorder, Social Anxiety Disorder, Phobias, and PTSD are all different forms of anxiety disorders.`,
      },
      {
        heading: 'Causes of Anxiety',
        text: `Anxiety can be caused by genetic factors, brain chemistry, trauma, stress, and environmental influences.`,
      },
      {
        heading: 'Diagnosis & Understanding',
        text: `Doctors use tools like GAD-7, clinical interviews, and medical tests to understand anxiety and rule out other conditions.`,
      },
    ],
  },

  'understanding-depression': {
    title: 'Understanding Depression',
    category: 'Depression',
    intro: `Depression is a serious mental health condition that affects mood, thinking, and daily functioning.

It is more than sadness — it can deeply impact motivation, relationships, and physical health.`,
    sections: [
      {
        heading: 'What is Depression?',
        text: `Depression is a mood disorder that causes persistent sadness and loss of interest in activities.`,
      },
      {
        heading: 'Causes of Depression',
        text: `It can be caused by trauma, stress, genetics, brain chemistry, or life events.`,
      },
      {
        heading: 'Understanding Its Impact',
        text: `Depression affects sleep, appetite, energy levels, and emotional stability.`,
      },
    ],
  },

  'understanding-ocd': {
    title: 'Understanding OCD',
    category: 'OCD',
    intro: `Obsessive Compulsive Disorder (OCD) is a mental health condition where individuals experience unwanted thoughts and repetitive behaviors.`,
    sections: [
      {
        heading: 'What is OCD?',
        text: `OCD involves obsessions (intrusive thoughts) and compulsions (repetitive behaviors).`,
      },
      {
        heading: 'Types of OCD',
        text: `Common types include contamination OCD, checking OCD, and symmetry OCD.`,
      },
      {
        heading: 'Impact on Daily Life',
        text: `OCD can interfere with daily routines, relationships, and productivity.`,
      },
    ],
  },

  'understanding-ptsd': {
    title: 'Understanding PTSD',
    category: 'PTSD',
    intro: `Post-Traumatic Stress Disorder (PTSD) develops after experiencing or witnessing traumatic events.`,
    sections: [
      {
        heading: 'What is PTSD?',
        text: `PTSD is a mental health condition triggered by traumatic experiences.`,
      },
      {
        heading: 'Common Triggers',
        text: `Triggers include loud noises, memories, places, or situations related to trauma.`,
      },
      {
        heading: 'Effects of PTSD',
        text: `It can cause flashbacks, anxiety, emotional numbness, and sleep problems.`,
      },
    ],
  },

  'anxiety-symptoms': {
    title: 'Anxiety Symptoms',
    category: 'Anxiety',
    intro: `Anxiety symptoms affect both the mind and body. They can appear suddenly or develop over time and vary in intensity.`,
    sections: [
      {
        heading: 'Physical Symptoms',
        text: `Rapid heartbeat, sweating, trembling, dizziness, shortness of breath, and fatigue are common physical signs of anxiety.`,
      },
      {
        heading: 'Emotional Symptoms',
        text: `Excessive worry, fear, restlessness, irritability, and feeling of losing control.`,
      },
      {
        heading: 'Behavioral Symptoms',
        text: `Avoiding situations, overthinking decisions, social withdrawal, and difficulty concentrating.`,
      },
    ],
  },

  'depression-symptoms': {
    title: 'Depression Symptoms',
    category: 'Depression',
    intro: `Depression symptoms affect emotional, physical, and cognitive functioning and can interfere with daily life.`,
    sections: [
      {
        heading: 'Emotional Symptoms',
        text: `Persistent sadness, hopelessness, emptiness, and loss of interest in activities.`,
      },
      {
        heading: 'Physical Symptoms',
        text: `Fatigue, sleep disturbances, appetite changes, and low energy levels.`,
      },
      {
        heading: 'Cognitive Symptoms',
        text: `Difficulty concentrating, memory issues, and negative thinking patterns.`,
      },
    ],
  },

  'ocd-symptoms': {
    title: 'OCD Symptoms',
    category: 'OCD',
    intro: `OCD symptoms involve unwanted thoughts (obsessions) and repetitive behaviors (compulsions).`,
    sections: [
      {
        heading: 'Obsessions',
        text: `Intrusive thoughts, fears of contamination, harm, or need for symmetry.`,
      },
      {
        heading: 'Compulsions',
        text: `Repeated checking, cleaning, counting, or organizing to reduce anxiety.`,
      },
      {
        heading: 'Impact on Life',
        text: `OCD can take up significant time and interfere with daily functioning.`,
      },
    ],
  },

  'ptsd-symptoms': {
    title: 'PTSD Symptoms',
    category: 'PTSD',
    intro: `PTSD symptoms appear after traumatic events and can affect emotional stability and behavior.`,
    sections: [
      {
        heading: 'Emotional Symptoms',
        text: `Anxiety, fear, anger, emotional numbness, and guilt.`,
      },
      {
        heading: 'Re-experiencing Symptoms',
        text: `Flashbacks, nightmares, and intrusive memories of trauma.`,
      },
      {
        heading: 'Avoidance & Behavior',
        text: `Avoiding triggers, isolation, and difficulty trusting others.`,
      },
    ],
  },
};
