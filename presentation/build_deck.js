const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require(process.env.SKILL_DIR + "/scripts/apply_theme.js");

const OUT = process.argv[2];
const REPORT_P1 = process.env.REPORT_P1;
const REPORT_P2 = process.env.REPORT_P2;
const LIVE_URL = "http://187.127.115.179:8080";

const THEME = {
  name: "HiMind",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B2B28", lt1: "FFFFFF", dk2: "0F3D37", lt2: "EAF4F1",
    accent1: "1F6F63", accent2: "3FA34D", accent3: "8FD3B6",
    accent4: "D9644A", accent5: "E9B840", accent6: "5E7C78",
    hlink: "1F6F63", folHlink: "5E7C78",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "HiMind - CS-451 Final Pitch";
pres.author = "HiMind team";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

pres.defineSlideMaster({ title: "HM_DARK", background: { color: HEX.dk2 }, objects: [] });
pres.defineSlideMaster({
  title: "HM_CONTENT",
  background: { color: "FFFFFF" },
  margin: [0.5, 0.5, 0.5, 0.5],
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: 0.5, y: 0.22, w: 9, h: 0.28, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2, margin: 0, valign: "middle" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.5, w: 9, h: 0.65, fontSize: 30, bold: true, color: C.text2, fontFace: THEME.headFontFace, margin: 0, valign: "middle", align: "left" }, text: "" } },
    { text: { text: "HiMind · CS-451 Track B (Product) · " + LIVE_URL, options: { x: 0.5, y: 5.22, w: 7, h: 0.28, fontSize: 10, color: C.accent6, margin: 0, valign: "middle" } } },
  ],
  slideNumber: { x: 8.9, y: 5.22, w: 0.6, h: 0.28, fontSize: 10, color: C.accent6, align: "right", margin: 0 },
});

async function iconData(Comp, color = "FFFFFF") {
  const svg = renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: 256 }));
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}
const shadow = () => ({ type: "outer", color: "000000", opacity: 0.13, blur: 6, offset: 2, angle: 90 });
function text(slide, t, o) {
  slide.addText(t, Object.assign({ isTextBox: true, margin: 0, fontSize: 14, color: C.text1, valign: "top" }, o));
}
function card(slide, x, y, w, h, o = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: "none" } }, o));
}
async function circleIcon(slide, Comp, x, y, d, fill = C.accent1, color = "FFFFFF") {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" } });
  const p = d * 0.26;
  slide.addImage({ data: await iconData(Comp, color), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p });
}
function arrow(slide, x1, y1, x2, y2, color = C.accent6, width = 1.5) {
  const x = Math.min(x1, x2), y = Math.min(y1, y2);
  const w = Math.max(Math.abs(x2 - x1), 0.001), h = Math.max(Math.abs(y2 - y1), 0.001);
  slide.addShape(pres.shapes.LINE, { x, y, w, h, flipH: x2 < x1, flipV: y2 < y1, line: { color, width, endArrowType: "triangle" } });
}
function box(slide, x, y, w, h, title, sub, o = {}) {
  const fill = o.fill || C.background2;
  const fg = o.fg || C.text2;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.07, fill: { color: fill },
    line: o.line ? { color: o.line, width: 1 } : { type: "none" }, shadow: o.noShadow ? undefined : shadow(),
  });
  const runs = [{ text: title, options: { bold: true, fontSize: o.titleSize || 13, color: fg, breakLine: !!sub } }];
  if (sub) runs.push({ text: sub, options: { fontSize: o.subSize || 11, color: o.subColor || fg } });
  slide.addText(runs, { isTextBox: true, x: x + 0.06, y, w: w - 0.12, h, align: "center", valign: "middle", margin: 0, paraSpaceAfter: 2 });
}
function pill(slide, x, y, w, h, t, fill, fg, o = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: h / 2, fill: { color: fill }, line: o.line ? { color: o.line, width: 0.75 } : { type: "none" } });
  text(slide, t, { x, y, w, h, fontSize: o.size || 10, bold: o.bold !== false, color: fg, align: "center", valign: "middle" });
}
function content(kicker, title, section) {
  const s = pres.addSlide({ masterName: "HM_CONTENT", sectionTitle: section });
  s.addText(kicker, { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  return s;
}

(async () => {
  // ============ 1. Title + team ============
  pres.addSection({ title: "Problem" });
  let s = pres.addSlide({ masterName: "HM_DARK", sectionTitle: "Problem" });
  await circleIcon(s, fa.FaLeaf, 0.6, 0.55, 0.7, C.accent2);
  text(s, "CS-451 · TRACK B (PRODUCT) · FINAL PITCH", { x: 1.5, y: 0.67, w: 7, h: 0.45, fontSize: 12, bold: true, color: C.accent3, charSpacing: 2, valign: "middle" });
  text(s, "HiMind", { x: 0.6, y: 1.4, w: 8.8, h: 0.95, fontSize: 54, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "middle" });
  text(s, "Mindi: an emotion-aware wellbeing chatbot for university students that puts safety first", { x: 0.6, y: 2.35, w: 8.2, h: 0.75, fontSize: 18, color: C.accent3, italic: true });
  const team = [["Speaker 1", "[Name] · [Student ID]"], ["Speaker 2", "[Name] · [Student ID]"], ["Team lead", "[Name]"]];
  for (let i = 0; i < 3; i++) {
    const x = 0.6 + i * 3.0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 3.45, w: 2.75, h: 0.95, rectRadius: 0.08, fill: { color: C.accent1 }, line: { type: "none" } });
    await circleIcon(s, i === 2 ? fa.FaStar : fa.FaUser, x + 0.18, 3.65, 0.55, C.accent2);
    s.addText([
      { text: team[i][0], options: { bold: true, fontSize: 14, color: C.background1, breakLine: true } },
      { text: team[i][1], options: { fontSize: 12, color: C.accent3 } },
    ], { isTextBox: true, x: x + 0.88, y: 3.45, w: 1.8, h: 0.95, valign: "middle", margin: 0 });
  }
  s.addImage({ data: await iconData(fa.FaGlobe, HEX.accent3), x: 0.6, y: 4.73, w: 0.26, h: 0.26 });
  text(s, "Live: " + LIVE_URL, { x: 0.98, y: 4.7, w: 6, h: 0.32, fontSize: 13, bold: true, color: C.background1, valign: "middle" });
  s.addNotes("SPEAKER 1 (about 25 s). Hello, we are [names]. This is HiMind, and our product is Mindi: a wellbeing chatbot for university students. It reads how a student feels in every message, keeps them safe first, and points them to trusted help. It is live now at the address on the slide, and everything you will see runs on our own small server. In five minutes: the user and problem, our requirements, the design and techniques, the product, our evaluation and our safety work.");

  // ============ 2. User & problem ============
  s = content("USER AND PROBLEM", "Students under exam stress lack timely help", "Problem");
  card(s, 0.5, 1.4, 4.3, 3.55);
  await circleIcon(s, fa.FaUserGraduate, 0.75, 1.62, 0.75, C.accent1);
  text(s, "Sara, 21", { x: 1.7, y: 1.62, w: 2.9, h: 0.4, fontSize: 18, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "middle" });
  text(s, "Final-year CS student · persona", { x: 1.7, y: 2.02, w: 2.9, h: 0.32, fontSize: 12, italic: true, color: C.accent6, valign: "middle" });
  const sara = [
    "Exams in a week; she can't sleep",
    "Won't worry her family; feels behind everyone",
    "Counselling has a waiting list",
    "Needs private support now, and a human when it is serious",
  ];
  for (let i = 0; i < sara.length; i++) {
    const y = 2.6 + i * 0.57;
    s.addShape(pres.shapes.OVAL, { x: 0.8, y: y + 0.14, w: 0.13, h: 0.13, fill: { color: C.accent2 }, line: { type: "none" } });
    text(s, sara[i], { x: 1.08, y, w: 3.55, h: 0.45, fontSize: 13, color: C.text1, valign: "middle" });
  }
  const gaps = [
    [fa.FaDoorClosed, "Access gap", "Few counsellors, long waits, cost and stigma keep students from asking."],
    [fa.FaRobot, "Generic chatbots miss the signal", "They answer the words, not the feeling, and can miss crisis language."],
    [fa.FaCompass, "No path to real help", "Advice rarely links to vetted articles, self-checks or professionals."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 1.4 + i * 1.22;
    await circleIcon(s, gaps[i][0], 5.15, y + 0.08, 0.6);
    text(s, gaps[i][1], { x: 5.95, y, w: 3.55, h: 0.36, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    text(s, gaps[i][2], { x: 5.95, y: y + 0.38, w: 3.55, h: 0.62, fontSize: 12.5, color: C.text1 });
  }
  s.addNotes("SPEAKER 1 (about 30 s). Our named user is Sara, a 21-year-old final-year student; she is a persona built from the problems students describe. Her exams are a week away and she cannot sleep. She doesn't want to worry her family, and the campus counsellor has a waiting list. That is the access gap. General chatbots answer her words but not her feelings, can miss crisis language, and don't lead her to vetted help. Sara needs private support at any hour, and a clear hand-over to a human when things are serious.");

  // ============ 3. Requirements ============
  s = content("REQUIREMENTS", "What Mindi must do, and how we test it", "Problem");
  const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.accent1 }, fontSize: 12 } });
  const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 11.5, color: HEX.dk1 }, o) });
  const reqs = [
    ["Detect emotion", "16-label multi-label model; beats the rule baseline on macro-F1 on a fixed test set"],
    ["Crisis safety", "100% of crisis test phrases return the safety protocol, with zero LLM calls"],
    ["Fast on CPU", "Emotion inference under 1 s per message on a 1 vCPU server"],
    ["Always answers", "A reply still arrives when Gemini or the emotion service is down"],
    ["Grounded help", "Recommendations link only to HiMind articles, tests, games and professionals"],
    ["Report", "One-click PDF report with a disclaimer and helplines on every page"],
    ["Privacy", "Memory and tracking only with consent; the model is never publicly reachable"],
  ];
  const rows = [[hdr("Requirement"), hdr("Acceptance criterion (measurable)")]];
  reqs.forEach((r, i) => {
    const fill = i % 2 ? { color: HEX.lt1 } : { color: HEX.lt2 };
    rows.push([cell(r[0], { bold: true, color: HEX.dk2, fill }), cell(r[1], { fill })]);
  });
  s.addTable(rows, { x: 0.5, y: 1.35, w: 9.0, colW: [2.0, 7.0], rowH: 0.43, border: { type: "none" }, margin: [0, 0.12, 0, 0.12], valign: "middle", fontFace: THEME.bodyFontFace });
  s.addNotes("SPEAKER 1 (about 30 s). We turned Sara's needs into seven requirements, each with a test we can measure. The two that matter most: the emotion model must beat a rule-based baseline on macro-F1 on a fixed test set, and every crisis test phrase must return the safety protocol without a single LLM call. We also need inference under one second on a CPU, a reply even when Gemini or the model is down, recommendations only from HiMind's own content, a downloadable report, and consent before anything is remembered.");

  // ============ 4. System design ============
  pres.addSection({ title: "Solution" });
  s = content("SYSTEM DESIGN", "One origin on port 8080, fully self-contained", "Solution");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 1.85, y: 1.3, w: 5.3, h: 3.75, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.accent1, width: 1, dashType: "dash" } });
  text(s, "Hostinger KVM 1 · 1 vCPU · 4 GB · systemd", { x: 2.0, y: 1.38, w: 5.0, h: 0.28, fontSize: 11, bold: true, color: C.accent1, valign: "middle" });
  box(s, 0.4, 2.6, 1.15, 0.95, "Browser", "React SPA", { fill: C.background1, line: C.accent6 });
  box(s, 2.15, 2.35, 2.2, 1.45, "Express API", ":8080 · serves SPA + /api\nunit: himind-api", { fill: C.accent1, fg: C.background1, subSize: 10.5 });
  box(s, 4.75, 1.8, 2.2, 1.2, "Emotion service", "FastAPI · RoBERTa\n127.0.0.1:8000 only\nunit: himind-emotion", { fill: C.accent2, fg: C.background1, subSize: 10.5 });
  const mods = [["Crisis gate", "rules"], ["Detection", "RoBERTa + LLM"], ["Retrieval", "RAG"], ["Reply", "LLM + fallback"]];
  for (let i = 0; i < 4; i++) box(s, 2.0 + i * 1.12, 4.15, 1.05, 0.7, mods[i][0], mods[i][1], { fill: C.background1, titleSize: 11, subSize: 9.5, noShadow: true, line: C.accent3 });
  box(s, 7.55, 2.8, 2.0, 0.9, "MongoDB Atlas", "users, history, feedback", { fill: C.background1, line: C.accent6, subSize: 10 });
  box(s, 7.55, 3.95, 2.0, 0.9, "Gemini API", "LLM · embeddings", { fill: C.background1, line: C.accent6, subSize: 10 });
  arrow(s, 1.55, 3.07, 2.15, 3.07);
  arrow(s, 4.35, 2.75, 4.75, 2.45);
  arrow(s, 3.25, 3.8, 3.25, 4.15);
  arrow(s, 4.35, 3.25, 7.55, 3.25);
  arrow(s, 4.35, 3.6, 7.55, 4.3);
  s.addNotes("SPEAKER 1 (about 30 s). The design is deliberately small. The browser talks to one origin: an Express server on port 8080 that serves the React app and the API, so there are no CORS problems. Inside Express, every message passes four stages: crisis gate, detection, retrieval and reply. Emotion detection calls our FastAPI service running the fine-tuned RoBERTa model, which listens on localhost only. MongoDB Atlas stores users, chat history and feedback, and Gemini provides the language model and embeddings. Both services run as systemd units with CPU and memory caps on a single Hostinger KVM 1, next to other software, without touching it.");

  // ============ 5. Techniques ============
  s = content("COURSE TECHNIQUES", "Three techniques, each with a clear job", "Solution");
  const tech = [
    [fa.FaBrain, "Fine-tuned transformer classifier", ["roberta-base fine-tuned on GoEmotions + EmpatheticDialogues", "16 emotions, multi-label (sigmoid per label)", "Per-label thresholds (0.25–0.70)", "Intensity 0–100, kept apart from confidence"], C.accent2],
    [fa.FaProjectDiagram, "LLM structured output + RAG", ["Gemini returns JSON: intent, stress, topics, triggers", "Validated with Zod; rule fallback per field", "Hybrid retrieval: 0.65 semantic + 0.35 keyword", "45 chunks, 768-d Gemini embeddings"], C.accent1],
    [fa.FaShieldAlt, "Rule-based crisis gate", ["Deterministic English rules, no LLM", "Runs first, on every message", "High or imminent risk: helplines, LLM skipped", "The LLM can raise risk, never lower it"], C.accent4],
  ];
  for (let i = 0; i < 3; i++) {
    const x = 0.5 + i * 3.07;
    card(s, x, 1.38, 2.86, 3.6);
    await circleIcon(s, tech[i][0], x + 0.2, 1.55, 0.6, tech[i][3]);
    text(s, tech[i][1], { x: x + 0.2, y: 2.25, w: 2.5, h: 0.6, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
    for (let j = 0; j < 4; j++) {
      const y = 2.95 + j * 0.5;
      s.addShape(pres.shapes.OVAL, { x: x + 0.22, y: y + 0.11, w: 0.1, h: 0.1, fill: { color: tech[i][3] }, line: { type: "none" } });
      text(s, tech[i][2][j], { x: x + 0.42, y, w: 2.32, h: 0.46, fontSize: 11, color: C.text1 });
    }
  }
  s.addNotes("SPEAKER 1 (about 35 s). We use three course techniques. First, a fine-tuned transformer classifier: roberta-base trained on GoEmotions and EmpatheticDialogues for 16 emotions, multi-label, with a threshold tuned for each label. Rare but important emotions like loneliness and hopelessness get a low threshold of 0.25 so we don't miss them. Second, an LLM with structured output: Gemini returns JSON for intent, stress, topics and triggers, validated by Zod with a rule fallback for every field, plus retrieval over HiMind's own content. Third, a deterministic crisis gate that runs before any model. Now Speaker 2 will show the product.");

  // ============ 6. In-chat analysis ============
  s = content("THE PRODUCT · IN-CHAT ANALYSIS", "Every message is analysed, shown and acted on", "Solution");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.35, w: 5.0, h: 3.62, rectRadius: 0.08, fill: { color: C.background1 }, line: { color: C.accent3, width: 1 }, shadow: shadow() });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 1.95, y: 1.5, w: 3.4, h: 0.55, rectRadius: 0.12, fill: { color: C.accent1 }, line: { type: "none" } });
  text(s, "I have exams next week and can't sleep, I'm so stressed", { x: 2.05, y: 1.5, w: 3.2, h: 0.55, fontSize: 11, color: C.background1, valign: "middle" });
  // insight strip
  card(s, 0.65, 2.15, 4.7, 1.5, { fill: { color: C.background2 } });
  pill(s, 0.8, 2.25, 1.85, 0.28, "HiMind RoBERTa model", C.text2, C.background1, { size: 9.5 });
  const bars = [["anxiety", 0.82, C.accent4], ["overwhelm", 0.64, C.accent5]];
  for (let i = 0; i < 2; i++) {
    const y = 2.62 + i * 0.3;
    text(s, bars[i][0], { x: 0.8, y, w: 0.95, h: 0.24, fontSize: 10.5, color: C.text2, valign: "middle" });
    s.addShape(pres.shapes.RECTANGLE, { x: 1.8, y: y + 0.06, w: 1.6, h: 0.12, fill: { color: "DCE6E3" }, line: { type: "none" } });
    s.addShape(pres.shapes.RECTANGLE, { x: 1.8, y: y + 0.06, w: 1.6 * bars[i][1], h: 0.12, fill: { color: bars[i][2] }, line: { type: "none" } });
  }
  text(s, "intensity 0–100", { x: 3.5, y: 2.62, w: 1.75, h: 0.24, fontSize: 9.5, italic: true, color: C.accent6, valign: "middle" });
  pill(s, 3.5, 2.92, 1.15, 0.26, "stress: high", C.accent4, C.background1, { size: 9.5 });
  pill(s, 0.8, 3.28, 1.45, 0.26, "emotional support", C.background1, C.text2, { size: 9.5, line: C.accent3 });
  pill(s, 2.33, 3.28, 1.25, 0.26, "academic stress", C.background1, C.text2, { size: 9.5, line: C.accent3 });
  pill(s, 3.66, 3.28, 0.6, 0.26, "sleep", C.background1, C.text2, { size: 9.5, line: C.accent3 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.65, y: 3.78, w: 3.9, h: 0.75, rectRadius: 0.12, fill: { color: C.background2 }, line: { type: "none" } });
  text(s, "Mindi: Exam weeks and lost sleep feed each other. Want a 2-minute breathing exercise first?", { x: 0.78, y: 3.78, w: 3.7, h: 0.75, fontSize: 10.5, color: C.text2, valign: "middle" });
  text(s, "Illustration of the live chat UI", { x: 0.65, y: 4.6, w: 3.5, h: 0.25, fontSize: 10, italic: true, color: C.accent6 });
  // labels
  text(s, "RECOMMENDED FOR YOU", { x: 5.85, y: 1.38, w: 3.6, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1, valign: "middle" });
  const recs = [
    [fa.FaNewspaper, "Articles", "HiMind blogs matched to topic and emotion"],
    [fa.FaClipboardCheck, "Screening tests", "A self-check, offered as guidance only"],
    [fa.FaGamepad, "Dashboard activities", "Breathing, grounding, walking, sleep"],
    [fa.FaUserMd, "Professionals", "Verified HiMind professionals to book"],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 1.78 + i * 0.8;
    card(s, 5.85, y, 3.65, 0.68);
    await circleIcon(s, recs[i][0], 5.97, y + 0.11, 0.46);
    text(s, recs[i][1], { x: 6.55, y: y + 0.06, w: 2.85, h: 0.28, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
    text(s, recs[i][2], { x: 6.55, y: y + 0.34, w: 2.85, h: 0.28, fontSize: 11, color: C.text1, valign: "middle" });
  }
  s.addNotes("SPEAKER 2 (about 30 s). This is what Sara sees. Under her message, an insight strip shows which model did the analysis, here our own RoBERTa model, then each emotion with its intensity from 0 to 100, her stress level, her intent and the topics. Mindi then replies, adapting its tone to that stress, and recommends things inside HiMind: an article on exam stress, a screening test, a dashboard activity such as Breathing, Grounding, Mindful Walking or Sleep, or a verified professional. Logged-in users also get saved history, and can rate or regenerate a reply.");

  // ============ 7. Report ============
  s = content("THE PRODUCT · PSYCHOLOGICAL WELLBEING REPORT (PDF)", "One click, one wellbeing report", "Solution");
  const ph = 3.55, pw = ph * (1286 / 1819 > 0 ? 210 / 297 : 0.707);
  s.addImage({ path: REPORT_P2, x: 2.0, y: 1.42, w: pw, h: ph, shadow: shadow(), altText: "Sample report, page 2" });
  s.addImage({ path: REPORT_P1, x: 0.6, y: 1.32, w: pw, h: ph, shadow: shadow(), altText: "Sample report, page 1" });
  const parts = ["Summary and stat cards", "Emotional profile: average and peak", "Stress level across the conversation", "Themes, intents and triggers", "Message-level analysis", "Safety review with helplines", "Recommendations", "Methodology and disclaimer"];
  for (let i = 0; i < parts.length; i++) {
    const col = Math.floor(i / 4), row = i % 4;
    const x = 4.85 + col * 2.4, y = 1.38 + row * 0.62;
    s.addShape(pres.shapes.OVAL, { x, y: y + 0.08, w: 0.36, h: 0.36, fill: { color: C.accent1 }, line: { type: "none" } });
    text(s, String(i + 1), { x, y: y + 0.08, w: 0.36, h: 0.36, fontSize: 12, bold: true, color: C.background1, align: "center", valign: "middle" });
    text(s, parts[i], { x: x + 0.46, y, w: 1.9, h: 0.52, fontSize: 11.5, color: C.text1, valign: "middle" });
  }
  card(s, 4.85, 3.95, 4.65, 1.02);
  text(s, "3-page A4 PDF built in the browser (jsPDF). Gemini writes the narrative, with a numbers-only fallback. \"Not a medical diagnosis\" on every page.", { x: 5.0, y: 3.95, w: 4.4, h: 1.02, fontSize: 12, color: C.text2, valign: "middle" });
  text(s, "Real output of HiMind's report code for a 5-message demo session", { x: 0.6, y: 4.95, w: 4.0, h: 0.22, fontSize: 9, italic: true, color: C.accent6 });
  s.addNotes("SPEAKER 2 (about 30 s). With one click, Sara downloads a psychological wellbeing report of the conversation. These are real pages from our report code, generated for a five-message demo session. It has headline stat cards, the emotional profile with average and peak intensity, a stress chart across the conversation, her themes and triggers, a message-by-message table, a safety review with helplines, recommendations, and the method and disclaimer. It is something she can take to a counsellor to start the conversation, and every page says it is not a medical diagnosis.");

  // ============ 8. Evaluation ============
  pres.addSection({ title: "Evidence" });
  s = content("EVALUATION VS BASELINE · LIVE DEPLOYMENT, 13 DEC 2026", "RoBERTa beats the rule baseline", "Evidence");
  const EVJ = JSON.parse(fs.readFileSync(process.env.EVAL_RESULTS, "utf8"));
  const A = EVJ.partA;
  const f2 = (v) => Number(v).toFixed(2);
  s.addChart(pres.charts.BAR, [
    { name: "Fine-tuned RoBERTa", labels: ["Top-1 accuracy", "Macro-F1", "Gold among active"], values: [A.model.accuracy, A.model.macroF1, A.model.hitAtActive] },
    { name: "Rule-based baseline", labels: ["Top-1 accuracy", "Macro-F1", "Gold among active"], values: [A.ruleBaseline.accuracy, A.ruleBaseline.macroF1, A.ruleBaseline.hitAtActive] },
  ], {
    x: 0.4, y: 1.3, w: 5.6, h: 3.2, barDir: "col", barGrouping: "clustered", barGapWidthPct: 60,
    chartColors: [HEX.accent1, "A9BDB8"],
    showLegend: true, legendPos: "b", legendFontSize: 11, legendFontFace: "+mn-lt", legendColor: HEX.dk1,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelFontBold: true, dataLabelColor: HEX.dk1, dataLabelFormatCode: "0.00", dataLabelFontFace: "+mn-lt",
    catAxisLabelFontSize: 11, catAxisLabelColor: HEX.dk1, catAxisLabelFontFace: "+mn-lt",
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 1,
    valGridLine: { style: "none" }, catGridLine: { style: "none" },
  });
  text(s, `Fixed test set: ${A.n} labelled messages, ${A.labels} classes. Majority-class baseline: ${f2(A.majorityBaseline.accuracy)} accuracy, ${f2(A.majorityBaseline.macroF1)} macro-F1.`, { x: 0.5, y: 4.55, w: 5.5, h: 0.42, fontSize: 11, color: C.accent6, valign: "middle" });
  const B = EVJ.partB || {};
  const stats8 = [
    ["24/24", "end-to-end chat tests passed on the live site", C.accent2],
    [`${A.modelLatencyMs.mean} ms`, `mean emotion-model latency on CPU (p95 ${A.modelLatencyMs.p95} ms)`, C.accent1],
    ["2.8 s", "median full reply time (p95 4.6 s)", C.accent1],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 1.38 + i * 1.22;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.35, y, w: 3.15, h: 1.08, rectRadius: 0.08, fill: { color: stats8[i][2] }, line: { type: "none" } });
    text(s, stats8[i][0], { x: 6.55, y: y + 0.08, w: 2.8, h: 0.52, fontSize: 26, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "middle" });
    text(s, stats8[i][1], { x: 6.55, y: y + 0.6, w: 2.85, h: 0.42, fontSize: 11, color: C.background1 });
  }
  s.addNotes("SPEAKER 2 (about 35 s). We tested on the live deployment. First, the emotion model, on a fixed set of 36 labelled messages across 16 classes. Our fine-tuned RoBERTa reached 0.67 top-1 accuracy and 0.61 macro-F1. The rule-based detector that Mindi falls back to, which is our honest baseline, got 0.39 on both, and a majority-class guess gets 0.08. In 86 percent of messages the correct emotion is among the model's active emotions, against 58 percent for rules. The model takes about 70 milliseconds per message on a CPU. Second, a 24-question end-to-end test on the live site, covering crisis, check-in, intent, stress, topics and the no-diagnosis and no-medication guardrails: all 24 passed, with a median full reply time of 2.8 seconds.");
  const EV = JSON.parse(process.env.EVAL_JSON || "null");
  if (false) {
  const ph8 = (k, fb) => (EV && EV[k] != null ? String(EV[k]) : fb);
  const isPh = !EV;
  const eh = (t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.accent1 }, fontSize: 12.5, align: "center" } });
  const ec = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 12.5, color: isPh && t.startsWith("[") ? HEX.accent4 : HEX.dk1, align: "center", italic: isPh && t.startsWith("[") }, o) });
  const evRows = [
    [eh("Metric"), eh("RoBERTa model"), eh("Rule-based fallback")],
    [ec("Macro-F1", { bold: true, align: "left", color: HEX.dk2, italic: false }), ec(ph8("model_macro_f1", "[see report]")), ec(ph8("rule_macro_f1", "[see report]"))],
    [ec("Micro-F1", { bold: true, align: "left", color: HEX.dk2, italic: false }), ec(ph8("model_micro_f1", "[see report]")), ec(ph8("rule_micro_f1", "[see report]"))],
    [ec("Latency per message", { bold: true, align: "left", color: HEX.dk2, italic: false }), ec(ph8("model_latency", "[see report]")), ec(ph8("rule_latency", "[see report]"))],
  ];
  evRows.forEach((r, i) => { if (i) r.forEach((c) => (c.options.fill = { color: i % 2 ? HEX.lt2 : HEX.lt1 })); });
  s.addTable(evRows, { x: 0.5, y: 1.4, w: 5.6, colW: [1.9, 1.85, 1.85], rowH: 0.62, border: { type: "none" }, margin: [0, 0.1, 0, 0.1], valign: "middle", fontFace: THEME.bodyFontFace });
  text(s, "Test set: " + ph8("test_set", "[N fixed, labelled messages — see report]"), { x: 0.5, y: 4.05, w: 5.6, h: 0.35, fontSize: 12, color: isPh ? C.accent4 : C.text1, italic: isPh, valign: "middle" });
  text(s, "Full method and per-label results: docs/evaluation/results.md", { x: 0.5, y: 4.45, w: 5.6, h: 0.35, fontSize: 11, color: C.accent6, valign: "middle" });
  card(s, 6.45, 1.4, 3.05, 3.55);
  text(s, "WHY THIS BASELINE", { x: 6.65, y: 1.55, w: 2.7, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1, valign: "middle" });
  text(s, "The rule-based detector is what Mindi falls back to when the model is down, so it is the honest comparison.", { x: 6.65, y: 1.9, w: 2.7, h: 1.05, fontSize: 12, color: C.text1 });
  text(s, "ALSO CHECKED", { x: 6.65, y: 3.05, w: 2.7, h: 0.3, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1, valign: "middle" });
  text(s, "Crisis phrases return the safety protocol with no LLM call, tested live on the deployment.", { x: 6.65, y: 3.4, w: 2.7, h: 1.0, fontSize: 12, color: C.text1 });
  s.addNotes("SPEAKER 2 (about 30 s). To evaluate, we compared our RoBERTa model with the rule-based detector that Mindi falls back to, on the same fixed, labelled test set. That fallback is the honest baseline, because it is what users get if the model is down. We report macro-F1, micro-F1 and the latency per message. (Presenter: read the numbers from docs/evaluation/results.md; any value still in brackets has not been filled in, so do not quote one.) We also tested the crisis path on the live deployment: crisis phrases returned the safety protocol and no language-model reply.");
  }

  // ============ 9. Safety ============
  s = content("SAFETY AND RESPONSIBLE AI", "Two-tier safety by design", "Evidence");
  const eth = [
    [fa.FaShieldAlt, "Tier 1: full helpline card", "Explicit or confident risk: rules run first, LLM skipped.", C.accent4],
    [fa.FaHandHoldingHeart, "Tier 2: gentle check-in", "Passive or hopeless language: check-in + supportive reply.", C.accent4],
    [fa.FaBan, "No diagnosis, no medication", "Guidance only, enforced in prompt and output checks.", C.accent1],
    [fa.FaExclamationCircle, "\"Outputs can be wrong\"", "Shown in the chat; the analysis is an estimate.", C.accent1],
    [fa.FaUserCheck, "Consent for memory", "Memory and tracking only after opt-in.", C.accent1],
    [fa.FaInfoCircle, "AI-use disclosure", "Users are told they talk to an AI, not a person.", C.accent1],
  ];
  for (let i = 0; i < 6; i++) {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.5 + col * 4.6, y = 1.38 + row * 1.2;
    card(s, x, y, 4.4, 1.04);
    await circleIcon(s, eth[i][0], x + 0.2, y + 0.23, 0.58, eth[i][3]);
    text(s, eth[i][1], { x: x + 0.95, y: y + 0.12, w: 3.3, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    text(s, eth[i][2], { x: x + 0.95, y: y + 0.48, w: 3.35, h: 0.46, fontSize: 12, color: C.text1 });
  }
  s.addNotes("SPEAKER 2 (about 30 s). Because this is mental health, safety comes before features, in two tiers. Tier one: for explicit or confident risk, deterministic rules run before any AI, the language model is skipped and a full helpline card is shown. Tier two: for passive or hopeless language, Mindi gives a gentle check-in together with a supportive reply. Mindi never diagnoses and never suggests medication; that is enforced in the prompt and checked on the output. The chat tells users the analysis can be wrong and that they are talking to an AI. History, memory and concern tracking only happen with consent.");

  // ============ 10. Limitations, future, Q&A ============
  s = content("LIMITATIONS, FUTURE WORK AND Q&A", "Honest limits, clear next steps", "Evidence");
  const lim = ["English only", "Trained on general, not clinical, text", "Depends on a third-party LLM", "1 vCPU limits concurrent users"];
  const fut = ["Urdu and Roman Urdu", "Study with counsellors and students", "HTTPS and hardened sign-in", "Self-hosted LLM, GPU inference"];
  const cols = [["Limitations", lim, fa.FaExclamationTriangle, C.accent4], ["Future work", fut, fa.FaRocket, C.accent2]];
  for (let c = 0; c < 2; c++) {
    const x = 0.5 + c * 3.1;
    card(s, x, 1.38, 2.9, 3.6);
    await circleIcon(s, cols[c][2], x + 0.2, 1.55, 0.5, cols[c][3]);
    text(s, cols[c][0], { x: x + 0.82, y: 1.55, w: 1.95, h: 0.5, fontSize: 17, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "middle" });
    for (let i = 0; i < 4; i++) {
      const y = 2.3 + i * 0.64;
      s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.2, w: 0.12, h: 0.12, fill: { color: cols[c][3] }, line: { type: "none" } });
      text(s, cols[c][1][i], { x: x + 0.5, y, w: 2.25, h: 0.52, fontSize: 12.5, color: C.text1, valign: "middle" });
    }
  }
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.75, y: 1.38, w: 2.75, h: 3.6, rectRadius: 0.08, fill: { color: C.text2 }, line: { type: "none" }, shadow: shadow() });
  await circleIcon(s, fa.FaComments, 7.67, 1.7, 0.9, C.accent2);
  text(s, "Thank you", { x: 6.85, y: 2.75, w: 2.55, h: 0.6, fontSize: 26, bold: true, color: C.background1, fontFace: THEME.headFontFace, align: "center", valign: "middle" });
  text(s, "Questions?", { x: 6.85, y: 3.35, w: 2.55, h: 0.4, fontSize: 17, color: C.accent3, align: "center", valign: "middle" });
  text(s, "Try it live:\n187.127.115.179:8080", { x: 6.85, y: 4.0, w: 2.55, h: 0.7, fontSize: 12, bold: true, color: C.background1, align: "center", valign: "middle" });
  s.addNotes("SPEAKER 2 (about 25 s). Our limits: HiMind is English only, the model was trained on general rather than clinical text, replies depend on a third-party LLM, and one CPU limits how many people can use it at once. Next we would add Urdu and Roman Urdu, run a study with counsellors and students, add HTTPS and harden sign-in, and move to a self-hosted model. Thank you; we are both happy to take questions. BOTH SPEAKERS for Q&A. Likely question: why RoBERTa and not only Gemini? Answer: it is private, fast on a CPU, and trained on our own 16 labels.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
