import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import Hero from "../components/Hero";

const blogs = {
  // ================= ANXIETY =================
  "understanding-anxiety": {
    title: "Understanding Anxiety",
    category: "Anxiety",

    intro: `We all experience feelings of nervousness, worry, fear, or anxiety at various points in our lives. Anxiety is a normal response to fear-provoking situations.

However, for people with an anxiety disorder, these feelings are excessive, persistent, and disrupt daily life such as relationships, work, and school.

These symptoms are often out of proportion or have no clear trigger.`,

    sections: [
      {
        heading: "Types of Anxiety Disorders",
        text: `Generalized Anxiety Disorder (GAD), Panic Disorder, Social Anxiety Disorder, Phobias, and PTSD are all different forms of anxiety disorders.`,
        image:
          "https://www.calmclinic.com/storage/images/351/qozgqq/main/w1600.png",
      },
      {
        heading: "Causes of Anxiety",
        text: `Anxiety can be caused by genetic factors, brain chemistry, trauma, stress, and environmental influences.`,
        image:
          "https://dam.northwell.edu/asset/1b147950-6aee-4b3e-a300-3abd9d15aebc/Drupal/TheWell_Thumbnail_AnxietyDisordersVideo.jpg",
      },
      {
        heading: "Diagnosis & Understanding",
        text: `Doctors use tools like GAD-7, clinical interviews, and medical tests to understand anxiety and rule out other conditions.`,
        image:
          "https://www.health.com/thmb/BXHq8sCVEXtGXc9oBKXioCR2ZTU=/4000x0/filters:no_upscale():max_bytes(150000):strip_icc()/Health-generalized-anxiety-disorder-overview-7494542-final-f5de704797354fd09b45e4790250842e.jpg",
      },
    ],
  },

  // ================= DEPRESSION =================
  "understanding-depression": {
    title: "Understanding Depression",
    category: "Depression",

    intro: `Depression is a serious mental health condition that affects mood, thinking, and daily functioning.

It is more than sadness — it can deeply impact motivation, relationships, and physical health.`,

    sections: [
      {
        heading: "What is Depression?",
        text: `Depression is a mood disorder that causes persistent sadness and loss of interest in activities.`,
        image:
          "https://images.unsplash.com/photo-1520975922203-b6f5b0d0b0d5",
      },
      {
        heading: "Causes of Depression",
        text: `It can be caused by trauma, stress, genetics, brain chemistry, or life events.`,
        image:
          "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
      },
      {
        heading: "Understanding Its Impact",
        text: `Depression affects sleep, appetite, energy levels, and emotional stability.`,
        image:
          "https://images.unsplash.com/photo-1512446733611-9099a758e5e0",
      },
    ],
  },

  // ================= OCD =================
  "understanding-ocd": {
    title: "Understanding OCD",
    category: "OCD",

    intro: `Obsessive Compulsive Disorder (OCD) is a mental health condition where individuals experience unwanted thoughts and repetitive behaviors.`,

    sections: [
      {
        heading: "What is OCD?",
        text: `OCD involves obsessions (intrusive thoughts) and compulsions (repetitive behaviors).`,
        image:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
      },
      {
        heading: "Types of OCD",
        text: `Common types include contamination OCD, checking OCD, and symmetry OCD.`,
        image:
          "https://images.unsplash.com/photo-1512446733611-9099a758e5e0",
      },
      {
        heading: "Impact on Daily Life",
        text: `OCD can interfere with daily routines, relationships, and productivity.`,
        image:
          "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
      },
    ],
  },

  // ================= PTSD =================
  "understanding-ptsd": {
    title: "Understanding PTSD",
    category: "PTSD",

    intro: `Post-Traumatic Stress Disorder (PTSD) develops after experiencing or witnessing traumatic events.`,

    sections: [
      {
        heading: "What is PTSD?",
        text: `PTSD is a mental health condition triggered by traumatic experiences.`,
        image:
          "https://images.unsplash.com/photo-1520975922203-b6f5b0d0b0d5",
      },
      {
        heading: "Common Triggers",
        text: `Triggers include loud noises, memories, places, or situations related to trauma.`,
        image:
          "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
      },
      {
        heading: "Effects of PTSD",
        text: `It can cause flashbacks, anxiety, emotional numbness, and sleep problems.`,
        image:
          "https://images.unsplash.com/photo-1512446733611-9099a758e5e0",
      },
    ],
  },
// ================= ANXIETY SYMPTOMS =================
"anxiety-symptoms": {
  title: "Anxiety Symptoms",
  category: "Anxiety",

  intro: `Anxiety symptoms affect both the mind and body. They can appear suddenly or develop over time and vary in intensity.`,

  sections: [
    {
      heading: "Physical Symptoms",
      text: `Rapid heartbeat, sweating, trembling, dizziness, shortness of breath, and fatigue are common physical signs of anxiety.`,
      image:
        "https://images.unsplash.com/photo-1520975922203-b6f5b0d0b0d5",
    },
    {
      heading: "Emotional Symptoms",
      text: `Excessive worry, fear, restlessness, irritability, and feeling of losing control.`,
      image:
        "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
    },
    {
      heading: "Behavioral Symptoms",
      text: `Avoiding situations, overthinking decisions, social withdrawal, and difficulty concentrating.`,
      image:
        "https://images.unsplash.com/photo-1512446733611-9099a758e5e0",
    },
  ],
},

// ================= DEPRESSION SYMPTOMS =================
"depression-symptoms": {
  title: "Depression Symptoms",
  category: "Depression",

  intro: `Depression symptoms affect emotional, physical, and cognitive functioning and can interfere with daily life.`,

  sections: [
    {
      heading: "Emotional Symptoms",
      text: `Persistent sadness, hopelessness, emptiness, and loss of interest in activities.`,
      image:
        "https://images.unsplash.com/photo-1512446733611-9099a758e5e0",
    },
    {
      heading: "Physical Symptoms",
      text: `Fatigue, sleep disturbances, appetite changes, and low energy levels.`,
      image:
        "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
    },
    {
      heading: "Cognitive Symptoms",
      text: `Difficulty concentrating, memory issues, and negative thinking patterns.`,
      image:
        "https://images.unsplash.com/photo-1520975922203-b6f5b0d0b0d5",
    },
  ],
},

// ================= OCD SYMPTOMS =================
"ocd-symptoms": {
  title: "OCD Symptoms",
  category: "OCD",

  intro: `OCD symptoms involve unwanted thoughts (obsessions) and repetitive behaviors (compulsions).`,

  sections: [
    {
      heading: "Obsessions",
      text: `Intrusive thoughts, fears of contamination, harm, or need for symmetry.`,
      image:
        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
    },
    {
      heading: "Compulsions",
      text: `Repeated checking, cleaning, counting, or organizing to reduce anxiety.`,
      image:
        "https://images.unsplash.com/photo-1512446733611-9099a758e5e0",
    },
    {
      heading: "Impact on Life",
      text: `OCD can take up significant time and interfere with daily functioning.`,
      image:
        "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
    },
  ],
},

// ================= PTSD SYMPTOMS =================
"ptsd-symptoms": {
  title: "PTSD Symptoms",
  category: "PTSD",

  intro: `PTSD symptoms appear after traumatic events and can affect emotional stability and behavior.`,

  sections: [
    {
      heading: "Emotional Symptoms",
      text: `Anxiety, fear, anger, emotional numbness, and guilt.`,
      image:
        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
    },
    {
      heading: "Re-experiencing Symptoms",
      text: `Flashbacks, nightmares, and intrusive memories of trauma.`,
      image:
        "https://images.unsplash.com/photo-1520975922203-b6f5b0d0b0d5",
    },
    {
      heading: "Avoidance & Behavior",
      text: `Avoiding triggers, isolation, and difficulty trusting others.`,
      image:
        "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
      },
    ],
  },
};

const BlogDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const blog = blogs[slug];

  if (!blog) {
    return (
      <div style={styles.notFound}>
        <h1>Blog Not Found</h1>
        <button onClick={() => navigate("/categories")} style={styles.button}>
          Back to Categories
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* HERO */}
      <Hero
        title={blog.title}
        subtitle={blog.category}
        image="https://images.unsplash.com/photo-1506126613408-eca07ce68773"
      />

      {/* CONTENT */}
      <div style={styles.container}>
        {/* INTRO */}
        <p style={styles.intro}>{blog.intro}</p>

        {/* SECTIONS */}
        {blog.sections.map((sec, index) => (
          <div key={index} style={styles.section}>
            <h2 style={styles.heading}>{sec.heading}</h2>

            <p style={styles.text}>{sec.text}</p>

            <img src={sec.image} alt="" style={styles.image} />
          </div>
        ))}

        <button
          style={styles.backButton}
          onClick={() => navigate(-1)}
        >
          ← Go Back
        </button>
      </div>
    </div>
  );
};

export default BlogDetail;

/* 🎨 STYLES */
const styles = {
  page: {
    fontFamily: "Poppins, sans-serif",
    backgroundColor: "#f7f9fb",
    minHeight: "100vh",
  },

  container: {
    maxWidth: "900px",
    margin: "auto",
    padding: "50px 20px",
  },

  intro: {
    fontSize: "18px",
    lineHeight: "1.9",
    color: "#444",
    marginBottom: "40px",
  },

  section: {
    marginBottom: "40px",
  },

  heading: {
    fontSize: "24px",
    marginBottom: "10px",
    color: "#222",
  },

  text: {
    fontSize: "16px",
    lineHeight: "1.8",
    color: "#555",
    marginBottom: "15px",
  },

  image: {
    width: "100%",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
  },

  backButton: {
    marginTop: "30px",
    padding: "12px 18px",
    borderRadius: "25px",
    border: "none",
     boxShadow:
      "0 12px 30px rgba(141,221,199,0.35)",

    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    cursor: "pointer",
  },

  button: {
    padding: "12px 18px",
    border: "none",
    borderRadius: "25px",
    backgroundColor: "#5fbdb0",
    color: "white",
    cursor: "pointer",
  },

  notFound: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "20px",
  },
};