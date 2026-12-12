import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

import { API_BASE } from "../services/api";
const SESSION_STORAGE_KEY = "himind_chatbot_session_id";
const CONSENT_STORAGE_KEY = "himind_chatbot_consent";

function getOrCreateSessionId() {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return "anonymous-session";
  }
}

const formatLabel = (value) =>
  String(value ?? "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

const WELCOME_MESSAGE = {
  sender: "bot",
  text: "Hi 🌸 I'm Mindi, your wellbeing companion. How are you feeling today?\n\nAs we talk, HiMind's own fine-tuned RoBERTa model detects your emotions and their intensity, and I estimate your stress level. I'll suggest articles and self-check tests from HiMind, and you can download your wellbeing report anytime.",
};

const SUGGESTED_PROMPTS = [
  "I'm feeling stressed about my exams",
  "I can't sleep properly lately",
  "Can you guide me through a breathing exercise?",
  "I feel lonely and don't know who to talk to",
];

const STRESS_COLORS = { low: "#16a34a", moderate: "#f59e0b", high: "#dc2626", unknown: "#94a3b8" };
const INTENSITY_COLORS = { mild: "#60a5fa", moderate: "#f59e0b", strong: "#dc2626" };

const EMOTION_EMOJI = {
  happiness: "😊", sadness: "😢", anger: "😠", fear: "😨", anxiety: "😰", loneliness: "🥺",
  frustration: "😤", guilt: "😔", shame: "😳", hopelessness: "😞", overwhelm: "😵", disappointment: "😕",
  relief: "😌", confusion: "😕", surprise: "😮", neutral: "😐", unknown: "🤔",
};

function InsightStrip({ d }) {
  if (!d) return null;
  const current = (d.emotion?.emotions ?? []).filter((e) => e.sourceType === "current");
  const top = current[0];
  const emotionName = top?.emotion ?? d.emotion?.primary ?? "unknown";
  const score = top?.intensityScore ?? 0;
  const level = top?.intensityLevel ?? "mild";
  const stressLevel = d.stress?.level ?? "unknown";
  const stressScore = d.stress?.score ?? 0;
  const usedModel = String(d.meta?.emotionModel ?? "").includes("roberta");
  const positiveEmotion = ["happiness", "relief", "surprise"].includes(emotionName);
  const calm = stressLevel === "low" && stressScore < 25 && (d.sentiment?.label === "positive" || positiveEmotion);
  const confidence = Math.round((d.emotion?.confidence ?? top?.confidence ?? 0) * 100);
  return (
    <div style={styles.insight} aria-label="Message insights">
      <div style={styles.insightHeader}>
        <span style={usedModel ? styles.modelBadge : styles.modelBadgeFallback}>
          {usedModel ? "🧠 HiMind RoBERTa model" : "⚙ Rule-based fallback"}
        </span>
        {usedModel && confidence > 0 && <span style={styles.confidence}>{confidence}% confidence</span>}
      </div>
      <div style={styles.emotionRow}>
        <span style={styles.emotionMain}>
          {EMOTION_EMOJI[emotionName] ?? "🙂"} {formatLabel(emotionName)}
        </span>
        {current.slice(1, 4).map((e) => (
          <span key={e.emotion} style={styles.emotionChip}>
            {EMOTION_EMOJI[e.emotion] ?? ""} {formatLabel(e.emotion)} {e.intensityScore}
          </span>
        ))}
      </div>
      <div style={styles.insightRow}>
        <span style={styles.insightKey}>Intensity</span>
        <div style={styles.bar}>
          <div style={{ ...styles.barFill, width: `${score}%`, background: INTENSITY_COLORS[level] ?? "#60a5fa" }} />
        </div>
        <span style={styles.insightNum}>{score ? `${score} · ${formatLabel(level)}` : "—"}</span>
      </div>
      <div style={styles.insightRow}>
        <span style={styles.insightKey}>Stress</span>
        {calm ? (
          <span style={{ ...styles.insightVal, color: "#16a34a", fontSize: 11 }}>😌 Calm, no stress signals</span>
        ) : stressLevel === "unknown" ? (
          <span style={{ ...styles.insightVal, color: "#64748b", fontSize: 11 }}>Not enough to tell</span>
        ) : (
          <>
            <div style={styles.bar}>
              <div style={{ ...styles.barFill, width: `${stressScore}%`, background: STRESS_COLORS[stressLevel] }} />
            </div>
            <span style={{ ...styles.insightNum, color: STRESS_COLORS[stressLevel] }}>
              {stressScore} · {formatLabel(stressLevel)}
            </span>
          </>
        )}
      </div>
      <div style={styles.chips}>
        <span style={styles.chipIntent}>🎯 {formatLabel(d.intent?.primary)}</span>
        {d.sentiment?.label && <span style={styles.chip}>{formatLabel(d.sentiment.label)}</span>}
        {(d.topicTrigger?.topics ?? [])
          .filter((t) => t !== "other" && t !== "unknown")
          .slice(0, 2)
          .map((t) => (
            <span key={t} style={styles.chip}>{formatLabel(t)}</span>
          ))}
        {d.crisis?.flagged && <span style={styles.chipCrisis}>⚠ Safety flag</span>}
      </div>
    </div>
  );
}

function Recommendations({ blogs = [], tests = [], professionals = [], activities = [], basis, onGo, isMember }) {
  if (!blogs.length && !tests.length && !professionals.length && !activities.length) return null;
  return (
    <div style={styles.recoBox}>
      <div style={styles.recoTitle}>✨ Recommended for you</div>
      {basis && <div style={styles.recoBasis}>Based on {basis}</div>}
      {blogs.map((b) => (
        <button key={b.slug} type="button" style={styles.recoCard} onClick={() => onGo(b.route)}>
          <span style={styles.recoIcon}>📖</span>
          <span style={styles.recoBody}>
            <span style={styles.recoKind}>Article · {formatLabel(b.category)}</span>
            <span style={styles.recoName}>{b.title}</span>
            {b.excerpt && <span style={styles.recoExcerpt}>{b.excerpt.slice(0, 90)}…</span>}
          </span>
          <span style={styles.recoGo}>Read →</span>
        </button>
      ))}
      {tests.map((t) => (
        <button key={t.id} type="button" style={styles.recoCard} onClick={() => onGo(t.route)}>
          <span style={styles.recoIcon}>📝</span>
          <span style={styles.recoBody}>
            <span style={styles.recoKind}>Screening test · {t.questionCount} questions</span>
            <span style={styles.recoName}>{t.title}</span>
            <span style={styles.recoExcerpt}>A self-check, not a diagnosis.</span>
          </span>
          <span style={styles.recoGo}>Start →</span>
        </button>
      ))}
      {activities.map((a) => (
        <button key={a.type} type="button" style={styles.recoCard} onClick={() => onGo(`/dashboard?activity=${a.type}`)}>
          <span style={styles.recoIcon}>{a.emoji}</span>
          <span style={styles.recoBody}>
            <span style={styles.recoKind}>Activity · on your Dashboard</span>
            <span style={styles.recoName}>{a.title}</span>
            <span style={styles.recoExcerpt}>{isMember ? a.text : `${a.text} (log in to play)`}</span>
          </span>
          <span style={styles.recoGo}>Play →</span>
        </button>
      ))}
      {professionals.map((p) => (
        <button key={p.id} type="button" style={styles.recoCard} onClick={() => onGo("/professionals")}>
          <span style={styles.recoIcon}>🩺</span>
          <span style={styles.recoBody}>
            <span style={styles.recoKind}>Professional · {p.speciality}</span>
            <span style={styles.recoName}>{p.fullName}</span>
          </span>
          <span style={styles.recoGo}>View →</span>
        </button>
      ))}
    </div>
  );
}

const DASHBOARD_ACTIVITIES = {
  breathing: { title: "Breathing Reset", emoji: "🌿", text: "A 2-minute guided breathing game to calm stress." },
  grounding: { title: "Grounding Exercise", emoji: "🧠", text: "5-4-3-2-1 senses game to come back to the present." },
  walking: { title: "Mindful Walking", emoji: "🚶", text: "A short guided walk to lift a low mood." },
  sleep: { title: "Sleep Relaxation", emoji: "🌙", text: "Wind-down routine to help you fall asleep." },
};

/* Pick 1–2 Dashboard activities that fit the analysis. */
function activitiesFrom(d) {
  if (!d || d.crisis?.flagged) return [];
  const emos = new Set((d.emotion?.emotions ?? []).filter((e) => e.sourceType === "current").map((e) => e.emotion));
  emos.add(d.emotion?.primary);
  const topics = new Set(d.topicTrigger?.topics ?? []);
  const picks = [];
  const add = (k) => !picks.includes(k) && picks.push(k);
  if (topics.has("sleep")) add("sleep");
  if (d.intent?.primary === "request_exercise") {
    add("breathing");
    add("grounding");
  }
  if (["anxiety", "fear", "overwhelm"].some((e) => emos.has(e)) || d.stress?.level === "high") add("breathing");
  if (["overwhelm", "confusion", "anger", "frustration"].some((e) => emos.has(e))) add("grounding");
  if (["sadness", "loneliness", "hopelessness", "disappointment"].some((e) => emos.has(e))) add("walking");
  return picks.slice(0, 2).map((type) => ({ type, ...DASHBOARD_ACTIVITIES[type] }));
}

const HELPLINES = [
  { label: "Rescue 1122", sub: "Emergency · Pakistan", href: "tel:1122", icon: "🚑" },
  { label: "Umang Helpline", sub: "0311-7786264 · Pakistan", href: "tel:03117786264", icon: "📞" },
  { label: "988 Lifeline", sub: "US & Canada", href: "tel:988", icon: "📞" },
  { label: "Find a helpline", sub: "findahelpline.com · worldwide", href: "https://findahelpline.com", icon: "🌍" },
];

function SafetyCard({ onGo }) {
  return (
    <div style={styles.safetyCard} role="alert">
      <div style={styles.safetyHead}>
        <span style={styles.safetyIcon}>💛</span>
        <div>
          <div style={styles.safetyTitle}>You don't have to go through this alone</div>
          <div style={styles.safetySub}>Your safety matters more than anything right now.</div>
        </div>
      </div>
      <p style={styles.safetyText}>
        It sounds like you're in a lot of pain. Please reach out to someone right now: a trusted person, or one of
        these free, confidential lines. If you are in immediate danger, call emergency services.
      </p>
      <div style={styles.helplineGrid}>
        {HELPLINES.map((h) => (
          <a
            key={h.label}
            href={h.href}
            target={h.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            style={styles.helplineBtn}
          >
            <span style={{ fontSize: 16 }}>{h.icon}</span>
            <span style={{ display: "flex", flexDirection: "column" }}>
              <span style={styles.helplineLabel}>{h.label}</span>
              <span style={styles.helplineSub}>{h.sub}</span>
            </span>
          </a>
        ))}
      </div>
      <div style={styles.safetyActions}>
        <button type="button" style={styles.safetyAction} onClick={() => onGo("/dashboard?activity=grounding")}>
          🧠 Ground myself with Mindi
        </button>
        <button type="button" style={styles.safetyAction} onClick={() => onGo("/professionals")}>
          🩺 Talk to a professional
        </button>
      </div>
      <div style={styles.safetyFoot}>I'm still here if you want to keep talking. 💬</div>
    </div>
  );
}

function CheckInCard({ onDismiss, onGo }) {
  const [showLines, setShowLines] = useState(false);
  return (
    <div style={styles.checkIn}>
      <div style={styles.checkInTitle}>💛 Just checking in</div>
      <div style={styles.checkInText}>
        Things sound really heavy right now. Are you safe? If it ever feels like too much, support is available
        any time.
      </div>
      {showLines && (
        <div style={{ ...styles.helplineGrid, marginTop: 6 }}>
          {HELPLINES.map((h) => (
            <a key={h.label} href={h.href} target={h.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" style={styles.helplineBtn}>
              <span style={{ fontSize: 14 }}>{h.icon}</span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span style={styles.helplineLabel}>{h.label}</span>
                <span style={styles.helplineSub}>{h.sub}</span>
              </span>
            </a>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
        {!showLines && (
          <button type="button" style={styles.checkInBtn} onClick={() => setShowLines(true)}>
            Show support options
          </button>
        )}
        <button type="button" style={styles.checkInBtn} onClick={() => onGo("/dashboard?activity=breathing")}>
          Breathe with me
        </button>
        <button type="button" style={styles.linkBtn} onClick={onDismiss}>
          I'm okay, thanks
        </button>
      </div>
    </div>
  );
}

/* Client-side trend check: several heavy, hopeless-sounding messages in a row. */
function risingDistress(detections) {
  const last = detections.slice(-3);
  if (last.length < 3) return false;
  return last.every((d) => {
    const heavy = (d?.emotion?.emotions ?? []).some(
      (e) => ["hopelessness", "sadness", "loneliness", "shame", "guilt"].includes(e.emotion) && e.intensityScore >= 60
    );
    return heavy && d?.sentiment?.label === "negative";
  });
}

function basisFrom(d) {
  if (!d) return "";
  return [
    d.emotion?.primary && !["neutral", "unknown"].includes(d.emotion.primary)
      ? `your ${formatLabel(d.emotion.primary).toLowerCase()}`
      : null,
    ...(d.topicTrigger?.topics ?? [])
      .filter((t) => t !== "other" && t !== "unknown")
      .slice(0, 2)
      .map((t) => formatLabel(t).toLowerCase()),
  ]
    .filter(Boolean)
    .join(", ");
}

function CommentBox({ onSubmit }) {
  const [value, setValue] = useState("");
  return (
    <div style={styles.commentBox}>
      <span style={styles.commentLabel}>Sorry about that. What could be better? (optional)</span>
      <div style={{ display: "flex", gap: 4 }}>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSubmit(value)}
          maxLength={500}
          style={styles.commentInput}
          placeholder="Your thoughts…"
        />
        <button type="button" style={styles.commentSend} onClick={() => onSubmit(value)}>
          {value.trim() ? "Send" : "Skip"}
        </button>
      </div>
    </div>
  );
}

function SessionRating({ onDone }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  return (
    <div style={styles.ratingCard}>
      <div style={styles.ratingTitle}>How is Mindi helping so far?</div>
      <div style={styles.ratingStars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            style={{ ...styles.star, color: n <= stars ? "#f59e0b" : "#cbd5e1" }}
            onClick={() => setStars(n)}
          >
            ★
          </button>
        ))}
      </div>
      {stars > 0 && (
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          style={styles.commentInput}
          placeholder="Anything you'd like to share about your experience? (optional)"
        />
      )}
      <div style={{ display: "flex", gap: 6, marginTop: 6, justifyContent: "flex-end" }}>
        <button type="button" style={styles.linkBtn} onClick={() => onDone(0)}>
          Not now
        </button>
        {stars > 0 && (
          <button type="button" style={styles.commentSend} onClick={() => onDone(stars, comment)}>
            Submit
          </button>
        )}
      </div>
    </div>
  );
}

const Chatbot = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const goTo = (route) => {
    if (!route) return;
    navigate(route);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.innerWidth < 700) setOpen(false);
  };
  const [open, setOpen] = useState(() => sessionStorage.getItem("himind_chat_open") === "1");
  const [message, setMessage] = useState("");
  const cacheKey = `himind_chat_${user?.id ?? "guest"}`;
  const [cached] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(cacheKey) || "null");
    } catch {
      return null;
    }
  });
  const [messages, setMessages] = useState(() => (cached?.messages?.length ? cached.messages : [WELCOME_MESSAGE]));
  const [eye, setEye] = useState({ x: 0, y: 0 });
  const [loading, setLoading] = useState(false);
  const [recentMessages, setRecentMessages] = useState(() => cached?.recentMessages ?? []);
  const [trackConcerns, setTrackConcerns] = useState(() => {
    try {
      return localStorage.getItem(CONSENT_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [sessionId] = useState(getOrCreateSessionId);
  const [analyses, setAnalyses] = useState(() => cached?.analyses ?? []);
  const [reportBusy, setReportBusy] = useState(false);
  const [restoredFor, setRestoredFor] = useState(() => (cached?.messages?.length && user?.id ? String(user.id) : null));
  const [botReplies, setBotReplies] = useState(0);
  const [ratingDone, setRatingDone] = useState(false);
  const messagesEndRef = useRef(null);

  /* Auto scroll */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  /* Cursor tracking for cute face eyes */
  useEffect(() => {
    const move = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 8;
      const y = (e.clientY / window.innerHeight - 0.5) * 8;
      setEye({ x, y });
    };

    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  /* Load saved consent for logged-in user */
  useEffect(() => {
    let active = true;
    if (!user?.email) return undefined;

    fetch(`${API_BASE}/api/chatbot/consent?userEmail=${encodeURIComponent(user.email)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.trackConcerns === "boolean") {
          setTrackConcerns(data.trackConcerns);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user?.email]);

  const handleToggleConsent = async (checked) => {
    setTrackConcerns(checked);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, String(checked));
    } catch {
      // Ignore storage failures in restricted browser modes.
    }

    try {
      await fetch(`${API_BASE}/api/chatbot/consent`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail: user?.email,
          sessionId,
          trackConcerns: checked,
          clearHistory: !checked,
        }),
      });
    } catch {
      // Local consent flag still governs requests sent to /api/chatbot/detect.
    }
  };

  const handleClearHistory = async () => {
    try {
      await fetch(`${API_BASE}/api/chatbot/history`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userEmail: user?.email, sessionId }),
      });
      setRecentMessages([]);
      setAnalyses([]);
      setMessages([WELCOME_MESSAGE]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Could not clear saved concern history right now." },
      ]);
    }
  };

  const memberAuth =
    user?.id && user?.chatToken ? { userId: String(user.id), chatToken: user.chatToken } : null;

  /* Restore the saved chat (logged-in users only) the first time the chat opens. */
  useEffect(() => {
    if (!memberAuth) {
      if (restoredFor) {
        setRestoredFor(null);
        setMessages([WELCOME_MESSAGE]);
        setAnalyses([]);
        setRecentMessages([]);
      }
      return undefined;
    }
    if (!open || restoredFor === memberAuth.userId) return undefined;
    let active = true;
    const qs = new URLSearchParams(memberAuth).toString();
    fetch(`${API_BASE}/api/chatbot/conversation?${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setRestoredFor(memberAuth.userId);
        if (!data?.success || !data.messages?.length) return;
        const restored = [];
        const restoredAnalyses = [];
        const recent = [];
        let lastDetection = null;
        for (const m of data.messages) {
          if (m.role === "user") {
            lastDetection = m.detection ?? null;
            restored.push({ sender: "user", text: m.text, detection: m.detection });
            if (m.detection) restoredAnalyses.push({ text: m.text, detection: m.detection, at: m.createdAt });
            recent.push({ role: "user", text: m.text });
          } else {
            restored.push({
              sender: "bot",
              id: m.mid,
              text: m.text,
              isSafety: m.isSafety,
              feedback: m.feedback,
              blogs: m.recommendations?.blogs ?? [],
              tests: m.recommendations?.tests ?? [],
              professionals: m.recommendations?.professionals ?? [],
              basis: basisFrom(lastDetection),
              activities: activitiesFrom(lastDetection),
            });
            if (!m.isSafety) recent.push({ role: "bot", text: m.text });
          }
        }
        setMessages([
          {
            sender: "bot",
            text: `Welcome back${user?.name ? `, ${user.name}` : ""} 🌸 Here's where we left off.${
              data.hasMemory ? " I remember a little from our past chats, so you don't need to repeat everything." : ""
            }`,
          },
          ...restored,
        ]);
        setAnalyses(restoredAnalyses);
        setRecentMessages(recent.slice(-8));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user?.id, user?.chatToken, restoredFor]);

  /* Keep the chat consistent across page changes and reloads (per browser tab). */
  useEffect(() => {
    try {
      sessionStorage.setItem(
        cacheKey,
        JSON.stringify({
          messages: messages.filter((m) => !m.typing).slice(-80),
          analyses: analyses.slice(-80),
          recentMessages,
        })
      );
    } catch {
      // storage full or disabled
    }
  }, [cacheKey, messages, analyses, recentMessages]);

  useEffect(() => {
    try {
      sessionStorage.setItem("himind_chat_open", open ? "1" : "0");
    } catch {
      // ignore
    }
  }, [open]);

  const requestReply = async ({ text, recent, regenerate = false, previousReply = "" }) => {
    const response = await fetch(`${API_BASE}/api/chatbot/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        recentMessages: recent.slice(-6),
        consent: { trackConcerns },
        userEmail: user?.email,
        sessionId,
        ...(memberAuth ?? {}),
        regenerate,
        previousReply,
      }),
    });
    const data = await response.json();
    if (!response.ok || !data?.success) {
      throw new Error(data?.message || "Mindi could not respond right now.");
    }
    const d = data.detection;
    const botMsg = data.safetyProtocol
      ? {
          sender: "bot",
          id: data.botMessageId,
          isSafety: true,
          text: `💛 ${data.safetyProtocol.title}\n\n${data.safetyProtocol.message}\n\n${data.safetyProtocol.guidance
            .map((g) => `• ${g}`)
            .join("\n")}`,
        }
      : {
          sender: "bot",
          id: data.botMessageId,
          text: data.reply,
          blogs: data.retrieval?.blogs?.slice(0, 2) ?? [],
          tests: data.retrieval?.screeningGuidance?.slice(0, 2) ?? [],
          professionals:
            d?.intent?.primary === "find_professional" || d?.stress?.level === "high"
              ? data.retrieval?.professionals?.slice(0, 1) ?? []
              : [],
          basis: basisFrom(d),
          activities: activitiesFrom(d),
          checkIn: Boolean(data.concern),
        };
    return { data, d, botMsg };
  };

  const sendMessage = async (override) => {
    const text = (typeof override === "string" ? override : message).trim();
    if (!text || loading) return;

    const userIndex = messages.length;
    setMessages((prev) => [
      ...prev,
      { sender: "user", text },
      { sender: "bot", typing: true, text: "Mindi is thinking..." },
    ]);
    setMessage("");
    setLoading(true);

    try {
      const { data, d, botMsg } = await requestReply({ text, recent: recentMessages });
      const trend = risingDistress([...analyses.map((a) => a.detection), d]);
      if (trend && !botMsg.isSafety) botMsg.checkIn = true;
      setMessages((prev) => {
        const next = prev.filter((m) => !m.typing);
        if (next[userIndex]?.sender === "user") next[userIndex] = { ...next[userIndex], detection: d };
        return [...next, botMsg];
      });
      setAnalyses((prev) => [...prev, { text, detection: d, at: new Date().toISOString() }]);
      setRecentMessages((prev) =>
        [...prev, { role: "user", text }, ...(data.reply ? [{ role: "bot", text: data.reply }] : [])].slice(-8)
      );
      setBotReplies((n) => n + 1);
    } catch (err) {
      setMessages((prev) => [
        ...prev.filter((m) => !m.typing),
        {
          sender: "bot",
          text: err.message || "Unable to reach Mindi right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* Regenerate: new answer to the latest user message, replacing the latest bot reply. */
  const regenerateLast = async () => {
    if (loading) return;
    const botIdx = messages.length - 1;
    const bot = messages[botIdx];
    const userMsg = messages[botIdx - 1];
    if (!bot || bot.sender !== "bot" || bot.isSafety || userMsg?.sender !== "user") return;

    setLoading(true);
    setMessages((prev) => prev.map((m, i) => (i === botIdx ? { ...m, regenerating: true } : m)));
    const base = recentMessages.slice(0, -2);
    try {
      const { data, botMsg } = await requestReply({
        text: userMsg.text,
        recent: base,
        regenerate: true,
        previousReply: bot.text,
      });
      setMessages((prev) => prev.map((m, i) => (i === botIdx ? botMsg : m)));
      if (data.reply) setRecentMessages([...base, { role: "user", text: userMsg.text }, { role: "bot", text: data.reply }]);
    } catch {
      setMessages((prev) => prev.map((m, i) => (i === botIdx ? { ...m, regenerating: false } : m)));
    } finally {
      setLoading(false);
    }
  };

  const postFeedback = (payload) =>
    fetch(`${API_BASE}/api/chatbot/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, ...(memberAuth ?? {}), ...payload }),
    }).catch(() => {});

  const rateMessage = (index, rating) => {
    const m = messages[index];
    if (!m?.id || m.feedback === rating) return;
    setMessages((prev) =>
      prev.map((x, i) => (i === index ? { ...x, feedback: rating, askComment: rating === "down" } : x))
    );
    postFeedback({ kind: "message", messageId: m.id, rating });
  };

  const sendMessageComment = (index, comment) => {
    const m = messages[index];
    setMessages((prev) => prev.map((x, i) => (i === index ? { ...x, askComment: false, commented: true } : x)));
    if (comment.trim()) postFeedback({ kind: "message", messageId: m.id, rating: "down", comment: comment.trim() });
  };

  /* One gentle, dismissible experience check per browser session, after a few replies. */
  const showSessionRating =
    botReplies >= 4 && !ratingDone && !loading && !sessionStorage.getItem("himind_rating_prompted");

  const finishSessionRating = (stars, comment) => {
    try {
      sessionStorage.setItem("himind_rating_prompted", "1");
    } catch {
      // ignore
    }
    setRatingDone(true);
    if (stars) postFeedback({ kind: "session", rating: String(stars), comment: comment?.trim() || undefined });
  };

  const startNewChat = async () => {
    if (memberAuth) {
      await fetch(`${API_BASE}/api/chatbot/conversation`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberAuth),
      }).catch(() => {});
    }
    setMessages([WELCOME_MESSAGE]);
    setAnalyses([]);
    setRecentMessages([]);
  };

  const handleDownloadReport = async () => {
    if (!analyses.length || reportBusy) return;
    setReportBusy(true);
    try {
      const { downloadWellbeingReport } = await import("../utils/report");
      await downloadWellbeingReport({ analyses, user, sessionId });
    } catch (err) {
      console.error(err);
      alert("Could not generate the report. Please try again.");
    } finally {
      setReportBusy(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes mindiFloat {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
          100% { transform: translateY(0px); }
        }
        @keyframes mindiBlink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }
      `}</style>

      {/* FLOATING CUTE FACE */}
      <div
        className="chatbot-root"
        style={styles.faceButton}
        onClick={() => setOpen((prev) => !prev)}
        role="button"
        tabIndex={0}
        aria-label="Toggle Mindi chatbot"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((prev) => !prev);
          }
        }}
      >
        <div style={styles.face}>
          <div style={styles.eyes}>
            <div style={styles.eye}>
              <div
                style={{
                  ...styles.pupil,
                  transform: `translate(${eye.x}px, ${eye.y}px)`,
                }}
              />
            </div>
            <div style={styles.eye}>
              <div
                style={{
                  ...styles.pupil,
                  transform: `translate(${eye.x}px, ${eye.y}px)`,
                }}
              />
            </div>
          </div>
          <div style={styles.blushLeft} />
          <div style={styles.blushRight} />
        </div>
      </div>

      {/* CHAT BOX */}
      {open && (
        <div className="chatbot-root" style={styles.chatBox}>
          <div style={styles.header}>
            <span style={styles.headerTitle}>🌸 Mindi</span>
            <button
              type="button"
              onClick={handleDownloadReport}
              disabled={!analyses.length || reportBusy}
              style={{ ...styles.reportBtn, opacity: analyses.length ? 1 : 0.5 }}
              title={analyses.length ? "Download your wellbeing report (PDF)" : "Chat first to generate a report"}
            >
              {reportBusy ? "Preparing…" : "📄 Report"}
            </button>
            {messages.length > 1 && (
              <button
                type="button"
                onClick={startNewChat}
                disabled={loading}
                style={{ ...styles.reportBtn, marginLeft: 0 }}
                title="Start a new chat (Mindi keeps a short memory of past chats)"
              >
                ＋ New
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={styles.closeBtn}
              aria-label="Close chat"
            >
              ✖
            </button>
          </div>

          <div style={styles.consentBar}>
            <label style={styles.consentLabel}>
              <input
                type="checkbox"
                checked={trackConcerns}
                onChange={(e) => handleToggleConsent(e.target.checked)}
                style={styles.checkbox}
              />
              <span>Remember repeated concerns</span>
            </label>
            {trackConcerns && (
              <button
                type="button"
                onClick={handleClearHistory}
                style={styles.clearBtn}
              >
                Clear
              </button>
            )}
          </div>

          <div style={styles.messages}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column" }}>
                {m.isSafety ? (
                  <SafetyCard onGo={goTo} />
                ) : (
                <div style={m.sender === "user" ? styles.userMsg : styles.botMsg}>
                  {m.text}
                </div>
                )}
                {m.sender === "user" && m.detection && <InsightStrip d={m.detection} />}
                {m.checkIn && !m.checkInDismissed && (
                  <CheckInCard
                    onGo={goTo}
                    onDismiss={() =>
                      setMessages((prev) => prev.map((x, j) => (j === i ? { ...x, checkInDismissed: true } : x)))
                    }
                  />
                )}
                {m.sender === "bot" && m.id && !m.typing && (
                  <div style={styles.msgActions}>
                    {!m.isSafety && (
                      <>
                        <button
                          type="button"
                          title="Helpful"
                          aria-label="Mark reply helpful"
                          style={{ ...styles.actionBtn, ...(m.feedback === "up" ? styles.actionOn : {}) }}
                          onClick={() => rateMessage(i, "up")}
                        >
                          👍
                        </button>
                        <button
                          type="button"
                          title="Not helpful"
                          aria-label="Mark reply not helpful"
                          style={{ ...styles.actionBtn, ...(m.feedback === "down" ? styles.actionOn : {}) }}
                          onClick={() => rateMessage(i, "down")}
                        >
                          👎
                        </button>
                      </>
                    )}
                    {i === messages.length - 1 && !m.isSafety && (
                      <button
                        type="button"
                        style={styles.actionBtn}
                        disabled={loading}
                        onClick={regenerateLast}
                        title="Get a different answer"
                      >
                        {m.regenerating ? "↻ Regenerating…" : "↻ Regenerate"}
                      </button>
                    )}
                    {m.commented && <span style={styles.thanks}>Thanks for the feedback 💛</span>}
                  </div>
                )}
                {m.askComment && <CommentBox onSubmit={(v) => sendMessageComment(i, v)} />}
                {m.sender === "bot" && (
                  <Recommendations
                    blogs={m.blogs}
                    tests={m.tests}
                    professionals={m.professionals}
                    activities={m.activities}
                    basis={m.basis}
                    onGo={goTo}
                    isMember={Boolean(user)}
                  />
                )}
              </div>
            ))}
            {showSessionRating && <SessionRating onDone={finishSessionRating} />}
            {messages.length === 1 && !loading && (
              <div style={styles.suggestions}>
                {SUGGESTED_PROMPTS.map((p) => (
                  <button key={p} type="button" style={styles.suggestion} onClick={() => sendMessage(p)}>
                    {p}
                  </button>
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div style={styles.inputBox}>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Talk to Mindi..."
              style={styles.input}
              maxLength={4000}
            />
            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={loading || !message.trim()}
              style={styles.send}
              aria-label="Send message"
            >
              ➤
            </button>
          </div>
          <div style={styles.notice}>
            Mindi is an AI and can make mistakes. It's not a diagnosis or a substitute for professional help.
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;

const styles = {
  /* FLOATING BUTTON */
  faceButton: {
    position: "fixed",
    bottom: 25,
    right: 25,
    width: 70,
    height: 70,
    borderRadius: "50%",
    background: "linear-gradient(135deg,#ffd6a5,#a0e7e5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    zIndex: 999999,
    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
    animation: "mindiFloat 3s ease-in-out infinite",
  },

  /* FACE */
  face: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "#fff",
    position: "relative",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  eyes: {
    display: "flex",
    gap: 10,
  },

  eye: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#222",
    position: "relative",
    animation: "mindiBlink 4s infinite",
  },

  pupil: {
    width: 4,
    height: 4,
    borderRadius: "50%",
    background: "#fff",
    position: "absolute",
    top: 3,
    left: 3,
  },

  blushLeft: {
    position: "absolute",
    bottom: 8,
    left: 6,
    width: 8,
    height: 5,
    borderRadius: "50%",
    background: "#ffb6c1",
  },

  blushRight: {
    position: "absolute",
    bottom: 8,
    right: 6,
    width: 8,
    height: 5,
    borderRadius: "50%",
    background: "#ffb6c1",
  },

  /* CHATBOX */
  chatBox: {
    position: "fixed",
    bottom: 110,
    right: 25,
    width: 370,
    maxWidth: "calc(100vw - 32px)",
    height: 560,
    maxHeight: "calc(100vh - 130px)",
    background: "white",
    borderRadius: 18,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    zIndex: 999999,
  },

  header: {
    padding: 10,
    background: "linear-gradient(135deg,#ffd6a5,#a0e7e5)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontWeight: 600,
    fontSize: 15,
    color: "#222",
  },

  reportBtn: {
    width: "auto",
    marginLeft: "auto",
    marginRight: 6,
    border: "1px solid rgba(0,0,0,0.15)",
    background: "rgba(255,255,255,0.75)",
    borderRadius: 8,
    padding: "3px 8px",
    fontSize: 11.5,
    fontWeight: 600,
    color: "#1f6f63",
    cursor: "pointer",
  },

  insight: {
    alignSelf: "flex-end",
    width: "85%",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: "6px 8px",
    marginTop: -2,
    marginBottom: 8,
    fontSize: 10.5,
    color: "#334155",
  },
  notice: { fontSize: 9.5, color: "#94a3b8", textAlign: "center", padding: "0 10px 6px", background: "#fff" },
  safetyCard: {
    alignSelf: "stretch",
    background: "linear-gradient(180deg,#fff7ed,#fff1f2)",
    border: "1px solid #fecdd3",
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
    boxShadow: "0 4px 14px rgba(244,63,94,0.12)",
  },
  safetyHead: { display: "flex", gap: 8, alignItems: "center", marginBottom: 6 },
  safetyIcon: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 17,
    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
    flexShrink: 0,
  },
  safetyTitle: { fontSize: 13, fontWeight: 800, color: "#9f1239" },
  safetySub: { fontSize: 10.5, color: "#be123c" },
  safetyText: { fontSize: 11.5, color: "#4c0519", lineHeight: 1.45, margin: "0 0 8px" },
  helplineGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 },
  helplineBtn: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "#fff",
    border: "1px solid #fecdd3",
    borderRadius: 10,
    padding: "6px 7px",
    textDecoration: "none",
    color: "#881337",
  },
  helplineLabel: { fontSize: 11, fontWeight: 700 },
  helplineSub: { fontSize: 9.5, color: "#be123c" },
  safetyActions: { display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" },
  safetyAction: {
    width: "auto",
    flex: 1,
    border: "none",
    background: "#1f6f63",
    color: "#fff",
    borderRadius: 10,
    padding: "6px 8px",
    fontSize: 11,
    fontWeight: 600,
    cursor: "pointer",
  },
  safetyFoot: { fontSize: 10.5, color: "#9f1239", textAlign: "center", marginTop: 8 },
  checkIn: {
    alignSelf: "flex-start",
    width: "88%",
    background: "#fff7ed",
    border: "1px solid #fed7aa",
    borderRadius: 12,
    padding: 8,
    marginBottom: 8,
  },
  checkInTitle: { fontSize: 11.5, fontWeight: 700, color: "#9a3412" },
  checkInText: { fontSize: 11, color: "#7c2d12", lineHeight: 1.4, marginTop: 2 },
  checkInBtn: {
    width: "auto",
    border: "1px solid #fdba74",
    background: "#fff",
    color: "#9a3412",
    borderRadius: 999,
    padding: "3px 9px",
    fontSize: 10.5,
    fontWeight: 600,
    cursor: "pointer",
  },
  msgActions: { display: "flex", alignItems: "center", gap: 4, marginTop: -3, marginBottom: 6, marginLeft: 4 },
  actionBtn: {
    width: "auto",
    border: "1px solid #e2e8f0",
    background: "#fff",
    borderRadius: 999,
    padding: "1px 7px",
    fontSize: 10.5,
    color: "#475569",
    cursor: "pointer",
    opacity: 0.85,
  },
  actionOn: { background: "#ccfbf1", borderColor: "#5eead4", opacity: 1 },
  thanks: { fontSize: 10, color: "#0f766e", marginLeft: 4 },
  commentBox: {
    alignSelf: "flex-start",
    width: "88%",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: 6,
    marginBottom: 8,
  },
  commentLabel: { fontSize: 10.5, color: "#475569", display: "block", marginBottom: 4 },
  commentInput: {
    flex: 1,
    width: "100%",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    padding: "4px 6px",
    fontSize: 11,
    outline: "none",
    marginTop: 4,
    boxSizing: "border-box",
  },
  commentSend: {
    width: "auto",
    border: "none",
    background: "#1f6f63",
    color: "#fff",
    borderRadius: 8,
    padding: "4px 10px",
    fontSize: 11,
    cursor: "pointer",
    marginTop: 4,
  },
  linkBtn: { width: "auto", border: "none", background: "transparent", color: "#64748b", fontSize: 11, cursor: "pointer" },
  ratingCard: {
    alignSelf: "stretch",
    background: "linear-gradient(180deg,#fffbeb,#ffffff)",
    border: "1px solid #fde68a",
    borderRadius: 12,
    padding: 8,
    margin: "4px 0 8px",
  },
  ratingTitle: { fontSize: 12, fontWeight: 700, color: "#92400e" },
  ratingStars: { display: "flex", gap: 2, marginTop: 2 },
  star: { width: "auto", border: "none", background: "transparent", fontSize: 20, cursor: "pointer", padding: 0, lineHeight: 1 },
  insightHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 5 },
  modelBadge: {
    background: "linear-gradient(135deg,#1f6f63,#2a9d8f)",
    color: "#fff",
    borderRadius: 999,
    padding: "2px 8px",
    fontSize: 9.5,
    fontWeight: 700,
    letterSpacing: 0.2,
  },
  modelBadgeFallback: { background: "#e2e8f0", color: "#475569", borderRadius: 999, padding: "2px 8px", fontSize: 9.5, fontWeight: 700 },
  confidence: { fontSize: 9.5, color: "#64748b", fontWeight: 600 },
  emotionRow: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4, marginBottom: 5 },
  emotionMain: { fontSize: 13, fontWeight: 700, color: "#0f172a", marginRight: 2 },
  emotionChip: { background: "#fef3c7", color: "#92400e", borderRadius: 999, padding: "1px 7px", fontSize: 10, fontWeight: 600 },
  recoBox: {
    alignSelf: "flex-start",
    width: "88%",
    background: "linear-gradient(180deg,#f0fdfa,#ffffff)",
    border: "1px solid #99f6e4",
    borderRadius: 12,
    padding: 8,
    marginTop: -2,
    marginBottom: 8,
  },
  recoTitle: { fontSize: 11.5, fontWeight: 700, color: "#115e59" },
  recoBasis: { fontSize: 10, color: "#64748b", marginBottom: 5 },
  recoCard: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 8,
    textAlign: "left",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: "6px 8px",
    marginTop: 5,
    cursor: "pointer",
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
  },
  recoIcon: { fontSize: 18, flexShrink: 0 },
  recoBody: { display: "flex", flexDirection: "column", flex: 1, minWidth: 0 },
  recoKind: { fontSize: 9.5, color: "#0f766e", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.3 },
  recoName: { fontSize: 12, fontWeight: 700, color: "#0f172a" },
  recoExcerpt: { fontSize: 10.5, color: "#64748b", lineHeight: 1.3 },
  recoGo: { fontSize: 11, fontWeight: 700, color: "#1f6f63", flexShrink: 0 },
  insightRow: { display: "flex", alignItems: "center", gap: 6, marginBottom: 3 },
  insightKey: { width: 52, color: "#64748b", fontWeight: 600, flexShrink: 0 },
  insightVal: { fontWeight: 600, color: "#0f172a" },
  insightNum: { width: 78, textAlign: "right", fontWeight: 600, flexShrink: 0 },
  bar: { flex: 1, height: 6, background: "#e2e8f0", borderRadius: 4, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4, transition: "width .4s ease" },
  chips: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 },
  chip: { background: "#e2e8f0", borderRadius: 999, padding: "1px 7px", fontSize: 10 },
  chipIntent: { background: "#ccfbf1", color: "#115e59", borderRadius: 999, padding: "1px 7px", fontSize: 10, fontWeight: 600 },
  chipCrisis: { background: "#fee2e2", color: "#991b1b", borderRadius: 999, padding: "1px 7px", fontSize: 10, fontWeight: 700 },
  resources: { display: "flex", flexDirection: "column", gap: 3, marginTop: 6, paddingTop: 6, borderTop: "1px dashed #fcd34d" },
  resourceLink: { color: "#1f6f63", fontWeight: 600, fontSize: 11.5, textDecoration: "none" },
  suggestions: { display: "flex", flexDirection: "column", gap: 5, marginTop: 4 },
  suggestion: {
    width: "auto",
    alignSelf: "flex-start",
    textAlign: "left",
    border: "1px solid #a0e7e5",
    background: "#f0fdfa",
    color: "#115e59",
    borderRadius: 12,
    padding: "5px 9px",
    fontSize: 11.5,
    cursor: "pointer",
  },

  closeBtn: {
    width: "auto",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: 14,
    color: "#222",
    padding: "2px 6px",
  },

  consentBar: {
    padding: "6px 10px",
    background: "#fffbeb",
    borderBottom: "1px solid #fde68a",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: 11.5,
    color: "#444",
  },

  consentLabel: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    cursor: "pointer",
  },

  checkbox: {
    width: "auto",
    margin: 0,
  },

  clearBtn: {
    width: "auto",
    border: "1px solid #f59e0b",
    background: "#fff",
    color: "#92400e",
    borderRadius: 6,
    padding: "2px 6px",
    fontSize: 11,
    cursor: "pointer",
  },

  messages: {
    flex: 1,
    padding: 10,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
  },

  userMsg: {
    alignSelf: "flex-end",
    maxWidth: "85%",
    background: "#dbeafe",
    color: "#1e293b",
    padding: 8,
    borderRadius: 12,
    marginBottom: 6,
    fontSize: 13,
    whiteSpace: "pre-wrap",
    textAlign: "left",
  },

  botMsg: {
    alignSelf: "flex-start",
    maxWidth: "88%",
    background: "#fef3c7",
    color: "#1e293b",
    padding: 8,
    borderRadius: 12,
    marginBottom: 6,
    fontSize: 12.5,
    lineHeight: 1.45,
    whiteSpace: "pre-wrap",
    textAlign: "left",
  },

  safetyMsg: {
    alignSelf: "flex-start",
    maxWidth: "90%",
    background: "#fee2e2",
    borderLeft: "4px solid #ef4444",
    color: "#7f1d1d",
    padding: 8,
    borderRadius: 12,
    marginBottom: 6,
    fontSize: 12.5,
    lineHeight: 1.45,
    whiteSpace: "pre-wrap",
    textAlign: "left",
  },

  inputBox: {
    display: "flex",
    padding: 8,
    gap: 6,
    borderTop: "1px solid #f1f5f9",
    background: "#fff",
  },

  input: {
    flex: 1,
    border: "none",
    outline: "none",
    padding: 8,
    borderRadius: 10,
    background: "#f5f5f5",
    fontSize: 13,
  },

  send: {
    width: 40,
    flexShrink: 0,
    border: "none",
    borderRadius: 10,
    background: "#a0e7e5",
    cursor: "pointer",
    fontSize: 14,
  },
};
