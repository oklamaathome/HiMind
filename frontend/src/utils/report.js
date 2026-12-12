import { jsPDF } from "jspdf";
import { API_BASE } from "../services/api.js";

/* ------------------------------------------------------------------
   HiMind Wellbeing Conversation Report (client-side PDF, jsPDF)
   Built from the session's per-message detection results.
------------------------------------------------------------------- */

const BRAND = [31, 111, 99]; // #1f6f63
const BRAND_LIGHT = [230, 244, 241];
const INK = [30, 41, 59];
const MUTED = [100, 116, 139];
const LINE = [226, 232, 240];
const STRESS_RGB = { low: [22, 163, 74], moderate: [245, 158, 11], high: [220, 38, 38], unknown: [148, 163, 184] };

const PAGE_W = 210;
const PAGE_H = 297;
const M = 16; // margin
const CW = PAGE_W - M * 2; // content width

const label = (v) =>
  String(v ?? "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

// jsPDF core fonts are Latin-1 only: strip emoji / unsupported glyphs.
const clean = (t) =>
  String(t ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, "")
    .trim();

const avg = (arr) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0);
const levelFromScore = (s) => (s >= 67 ? "high" : s >= 34 ? "moderate" : "low");

/* ---------- aggregate statistics ---------- */
export function computeReportStats(analyses) {
  const emo = {};
  const topics = {};
  const intents = {};
  const triggers = new Set();
  const stressScores = [];
  const stressDist = { low: 0, moderate: 0, high: 0 };
  let crisisCount = 0;
  const sentiments = {};

  for (const a of analyses) {
    const d = a.detection ?? {};
    const current = (d.emotion?.emotions ?? []).filter((e) => e.sourceType === "current" && e.emotion !== "neutral");
    for (const e of current) {
      emo[e.emotion] ??= { scores: [], count: 0 };
      emo[e.emotion].scores.push(e.intensityScore ?? 0);
      emo[e.emotion].count += 1;
    }
    for (const t of d.topicTrigger?.topics ?? []) if (t !== "other" && t !== "unknown") topics[t] = (topics[t] ?? 0) + 1;
    for (const t of d.topicTrigger?.triggers ?? []) triggers.add(t);
    if (d.intent?.primary) intents[d.intent.primary] = (intents[d.intent.primary] ?? 0) + 1;
    if (d.sentiment?.label) sentiments[d.sentiment.label] = (sentiments[d.sentiment.label] ?? 0) + 1;
    if (d.stress?.level && d.stress.level !== "unknown") {
      stressScores.push(d.stress.score ?? 0);
      stressDist[d.stress.level] = (stressDist[d.stress.level] ?? 0) + 1;
    }
    if (d.crisis?.flagged) crisisCount += 1;
  }

  const topEmotions = Object.entries(emo)
    .map(([emotion, v]) => ({ emotion, count: v.count, avgIntensity: avg(v.scores), peak: Math.max(...v.scores) }))
    .sort((a, b) => b.count - a.count || b.avgIntensity - a.avgIntensity)
    .slice(0, 6);

  const avgStress = avg(stressScores);
  return {
    messageCount: analyses.length,
    topEmotions,
    avgStress,
    peakStress: stressScores.length ? Math.max(...stressScores) : 0,
    overallStress: stressScores.length ? levelFromScore(avgStress) : "unknown",
    stressDistribution: stressDist,
    stressSeries: stressScores,
    topTopics: Object.entries(topics).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t]) => t),
    topicCounts: topics,
    intents: Object.entries(intents).sort((a, b) => b[1] - a[1]).map(([intent, count]) => ({ intent, count })),
    sentiments,
    triggers: [...triggers].slice(0, 12),
    crisisCount,
  };
}

/* ---------- PDF drawing helpers ---------- */
function createWriter(doc) {
  let y = 0;
  const w = {
    get y() {
      return y;
    },
    set y(v) {
      y = v;
    },
    ensure(h) {
      if (y + h > PAGE_H - 22) {
        doc.addPage();
        y = 22;
      }
    },
    heading(num, text) {
      w.ensure(16);
      y += 4;
      doc.setFillColor(...BRAND);
      doc.rect(M, y - 4.2, 1.6, 6, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12.5);
      doc.setTextColor(...BRAND);
      doc.text(`${num}. ${text}`, M + 4, y);
      y += 3;
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.3);
      doc.line(M, y, M + CW, y);
      y += 6;
    },
    para(text, opts = {}) {
      const size = opts.size ?? 10;
      doc.setFont("helvetica", opts.bold ? "bold" : opts.italic ? "italic" : "normal");
      doc.setFontSize(size);
      doc.setTextColor(...(opts.color ?? INK));
      const lines = doc.splitTextToSize(clean(text), opts.width ?? CW);
      const lh = size * 0.43;
      for (const ln of lines) {
        w.ensure(lh + 1);
        doc.text(ln, opts.x ?? M, y);
        y += lh;
      }
      y += opts.after ?? 3;
    },
    bullet(text) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(clean(text), CW - 7);
      w.ensure(lines.length * 4.3 + 1);
      doc.setFillColor(...BRAND);
      doc.circle(M + 2, y - 1.2, 0.9, "F");
      doc.setTextColor(...INK);
      lines.forEach((ln, i) => doc.text(ln, M + 6, y + i * 4.3));
      y += lines.length * 4.3 + 1.6;
    },
    table(columns, rows, opts = {}) {
      const rowH = opts.rowH ?? 7;
      const fs = opts.fontSize ?? 9;
      const drawHeader = () => {
        doc.setFillColor(...BRAND);
        doc.rect(M, y, CW, rowH, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(fs);
        doc.setTextColor(255, 255, 255);
        let x = M;
        for (const c of columns) {
          doc.text(c.title, x + 2, y + rowH / 2 + 1.3);
          x += c.width;
        }
        y += rowH;
      };
      w.ensure(rowH * 2);
      drawHeader();
      rows.forEach((row, ri) => {
        const cellLines = columns.map((c, ci) =>
          c.render ? [] : doc.splitTextToSize(clean(row[ci]), c.width - 4)
        );
        const h = Math.max(rowH, ...cellLines.map((l) => l.length * (fs * 0.42) + 3));
        if (y + h > PAGE_H - 22) {
          doc.addPage();
          y = 22;
          drawHeader();
        }
        if (ri % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(M, y, CW, h, "F");
        }
        let x = M;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(fs);
        doc.setTextColor(...INK);
        columns.forEach((c, ci) => {
          if (c.render) c.render(doc, row[ci], x, y, c.width, h);
          else cellLines[ci].forEach((ln, li) => doc.text(ln, x + 2, y + 4.6 + li * fs * 0.42));
          x += c.width;
        });
        doc.setDrawColor(...LINE);
        doc.line(M, y + h, M + CW, y + h);
        y += h;
      });
      y += 5;
    },
  };
  return w;
}

const barCell = (rgbFor) => (doc, value, x, y, width, h) => {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const bw = width - 18;
  doc.setFillColor(...LINE);
  doc.roundedRect(x + 2, y + h / 2 - 1.6, bw, 3.2, 1.2, 1.2, "F");
  doc.setFillColor(...rgbFor(v));
  if (v > 0) doc.roundedRect(x + 2, y + h / 2 - 1.6, (bw * v) / 100, 3.2, 1.2, 1.2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...INK);
  doc.text(String(v), x + bw + 4, y + h / 2 + 1.3);
};
const intensityRgb = (v) => (v >= 67 ? [220, 38, 38] : v >= 34 ? [245, 158, 11] : [96, 165, 250]);
const stressRgb = (v) => STRESS_RGB[levelFromScore(v)];

function drawStressChart(doc, w, series) {
  if (series.length < 2) return;
  const h = 38;
  w.ensure(h + 12);
  const x0 = M + 8;
  const y0 = w.y;
  const cw = CW - 12;
  // bands
  [[67, 100, [254, 226, 226]], [34, 67, [254, 243, 199]], [0, 34, [220, 252, 231]]].forEach(([lo, hi, c]) => {
    doc.setFillColor(...c);
    doc.rect(x0, y0 + h - (hi / 100) * h, cw, ((hi - lo) / 100) * h, "F");
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...MUTED);
  ["100", "67", "34", "0"].forEach((t) => doc.text(t, M, y0 + h - (Number(t) / 100) * h + 1));
  const step = cw / (series.length - 1);
  doc.setDrawColor(...BRAND);
  doc.setLineWidth(0.8);
  for (let i = 1; i < series.length; i++) {
    doc.line(x0 + (i - 1) * step, y0 + h - (series[i - 1] / 100) * h, x0 + i * step, y0 + h - (series[i] / 100) * h);
  }
  series.forEach((v, i) => {
    doc.setFillColor(...stressRgb(v));
    doc.circle(x0 + i * step, y0 + h - (v / 100) * h, 1.2, "F");
  });
  doc.setLineWidth(0.3);
  doc.text("Message 1", x0, y0 + h + 4);
  doc.text(`Message ${series.length}`, x0 + cw, y0 + h + 4, { align: "right" });
  w.y = y0 + h + 10;
}

function drawStatCards(doc, w, cards) {
  const gap = 4;
  const cw = (CW - gap * (cards.length - 1)) / cards.length;
  const h = 22;
  w.ensure(h + 4);
  cards.forEach((c, i) => {
    const x = M + i * (cw + gap);
    doc.setFillColor(...BRAND_LIGHT);
    doc.roundedRect(x, w.y, cw, h, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...(c.color ?? BRAND));
    doc.text(clean(c.value), x + cw / 2, w.y + 10, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(clean(c.label), x + cw / 2, w.y + 17, { align: "center" });
  });
  w.y += h + 7;
}

async function fetchSummary(stats) {
  try {
    const res = await fetch(`${API_BASE}/api/chatbot/report-summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stats }),
    });
    const data = await res.json();
    if (data?.success && data.summary) return data.summary;
  } catch {
    /* use local fallback */
  }
  return null;
}

function localSummary(stats) {
  const top = stats.topEmotions[0];
  return {
    overview: `This report summarises ${stats.messageCount} message(s) shared with Mindi. ${
      top ? `The most prominent emotion was ${label(top.emotion)} (average intensity ${top.avgIntensity}/100).` : ""
    } Average language-based stress was ${stats.avgStress}/100.`,
    emotionalPatterns: stats.topEmotions.length
      ? `Emotions observed included ${stats.topEmotions.map((e) => label(e.emotion)).join(", ")}.`
      : "Not enough emotional language was shared for a pattern summary.",
    stressAnalysis: `Stress peaked at ${stats.peakStress}/100.`,
    recommendations: [
      "Practise a short breathing or grounding exercise when stress rises.",
      "Keep a regular sleep routine and take short breaks.",
      "Use the HiMind Mood Journal to track your feelings.",
      "If these feelings persist, speak with a qualified mental health professional.",
    ],
  };
}

/* ---------- main ---------- */
export async function downloadWellbeingReport({ analyses, user, sessionId }) {
  const stats = computeReportStats(analyses);
  const summary = (await fetchSummary(stats)) ?? localSummary(stats);
  const now = new Date();
  const reportId = `HM-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(sessionId ?? "").slice(0, 6).toUpperCase()}`;

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const w = createWriter(doc);

  /* Cover header */
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, PAGE_W, 46, "F");
  doc.setFillColor(160, 231, 229);
  doc.rect(0, 46, PAGE_W, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("HiMind", M, 20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.text("Psychological Wellbeing Conversation Report", M, 29);
  doc.setFontSize(9);
  doc.text("Generated by Mindi - AI wellbeing companion", M, 37);
  doc.setFontSize(8.5);
  doc.text(`Report ID: ${reportId}`, PAGE_W - M, 20, { align: "right" });
  doc.text(now.toLocaleString(), PAGE_W - M, 26, { align: "right" });
  doc.text("CONFIDENTIAL", PAGE_W - M, 37, { align: "right" });

  /* Client details box */
  w.y = 56;
  doc.setDrawColor(...LINE);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(M, w.y, CW, 22, 2, 2, "S");
  const details = [
    ["Name", clean(user?.name || user?.fullName || "Guest user")],
    ["Email", clean(user?.email || "Not signed in")],
    ["Session date", now.toLocaleDateString()],
    ["Messages analysed", String(stats.messageCount)],
  ];
  details.forEach(([k, v], i) => {
    const x = M + 4 + (i % 2) * (CW / 2);
    const yy = w.y + 8 + Math.floor(i / 2) * 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(`${k}:`, x, yy);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...INK);
    doc.text(v, x + 32, yy);
  });
  w.y += 30;

  /* Key indicators */
  const top = stats.topEmotions[0];
  drawStatCards(doc, w, [
    { value: top ? label(top.emotion) : "-", label: "Dominant emotion" },
    { value: top ? `${top.avgIntensity}/100` : "-", label: "Avg. emotion intensity" },
    { value: `${stats.avgStress}/100`, label: `Avg. stress (${label(stats.overallStress)})`, color: STRESS_RGB[stats.overallStress] },
    { value: String(stats.crisisCount), label: "Safety flags", color: stats.crisisCount ? [220, 38, 38] : BRAND },
  ]);

  /* 1. Summary */
  w.heading(1, "Summary");
  w.para(summary.overview);

  /* 2. Emotional profile */
  w.heading(2, "Emotional Profile");
  w.para(summary.emotionalPatterns);
  if (stats.topEmotions.length) {
    w.table(
      [
        { title: "Emotion", width: 42 },
        { title: "Occurrences", width: 26 },
        { title: "Average intensity", width: 57, render: barCell(intensityRgb) },
        { title: "Peak intensity", width: CW - 125, render: barCell(intensityRgb) },
      ],
      stats.topEmotions.map((e) => [label(e.emotion), String(e.count), e.avgIntensity, e.peak])
    );
  }

  /* 3. Stress assessment */
  w.heading(3, "Stress Assessment");
  w.para(summary.stressAnalysis);
  const sd = stats.stressDistribution;
  w.para(
    `Distribution across messages - Low: ${sd.low}, Moderate: ${sd.moderate}, High: ${sd.high}. Peak stress: ${stats.peakStress}/100.`,
    { size: 9, color: MUTED }
  );
  if (stats.stressSeries.length >= 2) {
    w.ensure(60);
    w.para("Stress level across the conversation", { size: 9, bold: true, after: 2 });
    drawStressChart(doc, w, stats.stressSeries);
  }

  /* 4. Themes, intents and triggers */
  w.heading(4, "Themes, Intentions and Possible Triggers");
  w.table(
    [
      { title: "Category", width: 40 },
      { title: "Observed in this conversation", width: CW - 40 },
    ],
    [
      ["Topics", stats.topTopics.map(label).join(", ") || "None identified"],
      ["User intentions", stats.intents.map((i) => `${label(i.intent)} (${i.count})`).join(", ") || "-"],
      ["Possible triggers", stats.triggers.join(", ") || "None identified"],
      ["Sentiment", Object.entries(stats.sentiments).map(([k, v]) => `${label(k)} (${v})`).join(", ") || "-"],
    ]
  );

  /* 5. Message timeline */
  w.heading(5, "Message-level Analysis");
  w.table(
    [
      { title: "#", width: 8 },
      { title: "Message (excerpt)", width: 66 },
      { title: "Emotion / intensity", width: 40 },
      { title: "Stress", width: 26 },
      { title: "Intent", width: CW - 140 },
    ],
    analyses.map((a, i) => {
      const d = a.detection ?? {};
      const e = (d.emotion?.emotions ?? []).find((x) => x.sourceType === "current");
      return [
        String(i + 1),
        a.text.length > 110 ? `${a.text.slice(0, 107)}...` : a.text,
        e ? `${label(e.emotion)} ${e.intensityScore}/100` : label(d.emotion?.primary),
        `${label(d.stress?.level)} ${d.stress?.score ?? 0}`,
        `${label(d.intent?.primary)}${d.crisis?.flagged ? " [SAFETY FLAG]" : ""}`,
      ];
    }),
    { fontSize: 8.5 }
  );

  /* 6. Safety */
  w.heading(6, "Safety Review");
  if (stats.crisisCount) {
    w.para(
      `${stats.crisisCount} message(s) contained language that HiMind's safety system flagged as potentially concerning. The user was shown immediate support resources. Speaking with a trusted person or mental health professional is strongly encouraged.`,
      { color: [153, 27, 27] }
    );
  } else {
    w.para("No crisis or self-harm language was detected during this conversation.");
  }
  w.para(
    "Support: Pakistan - Rescue 1122 (emergency), Umang Helpline 0311-7786264. International - findahelpline.com.",
    { size: 9, color: MUTED }
  );

  /* 7. Recommendations */
  w.heading(7, "Wellbeing Recommendations");
  for (const r of summary.recommendations ?? []) w.bullet(r);
  w.y += 2;
  w.para(
    "HiMind resources: self-check assessments (Tests), Mood Journal, Breathing exercises, Calming sounds, and verified Professionals for consultation.",
    { size: 9, color: MUTED }
  );

  /* 8. Methodology */
  w.heading(8, "Methodology and Disclaimer");
  w.para(
    "Emotions and their intensity (0-100) were identified by HiMind's fine-tuned RoBERTa emotion model (16 emotion classes). Sentiment, intent, topics, triggers and language-based stress were estimated by the HiMind analysis engine, with deterministic crisis-language rules applied before any AI processing.",
    { size: 9 }
  );
  w.para(
    "This report reflects patterns in written language during one conversation. It is NOT a clinical assessment or medical diagnosis and must not be used as one. For any concern about your mental health, please consult a qualified mental health professional.",
    { size: 9, bold: true, color: [153, 27, 27] }
  );

  /* Footer on every page */
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...LINE);
    doc.line(M, PAGE_H - 14, PAGE_W - M, PAGE_H - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text("HiMind Wellbeing Report - not a medical diagnosis. Confidential.", M, PAGE_H - 9);
    doc.text(`Page ${p} of ${pages}`, PAGE_W - M, PAGE_H - 9, { align: "right" });
  }

  doc.save(`HiMind_Wellbeing_Report_${now.toISOString().slice(0, 10)}.pdf`);
}
