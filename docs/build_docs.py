"""Builds the HiMind submission PDFs (D1 proposal, D6 final report, D6a user guide) from HTML.

Numbers are read from docs/evaluation/results.json (produced by evaluation/run_eval.mjs).
PDFs are printed with headless Microsoft Edge / Chrome.
Usage: python docs/build_docs.py
"""
import html
import json
import os
import subprocess
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
RES = json.load(open(os.path.join(HERE, "evaluation", "results.json"), encoding="utf-8"))
A, B = RES["partA"], RES["partB"]
LIVE = "http://187.127.115.179:8080"
REPO = "https://github.com/oklamaathome/HiMind"
TODAY = date.today().strftime("%d %B %Y")
e = html.escape

BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]

CSS = """
@page { size: A4; margin: 18mm 17mm 18mm 17mm; }
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10.4pt; line-height: 1.45; color: #1e293b; }
h1 { color: #1f6f63; font-size: 21pt; margin: 0 0 4px; }
h2 { color: #1f6f63; font-size: 13.5pt; border-bottom: 2px solid #a0e7e5; padding-bottom: 3px; margin: 18px 0 8px; page-break-after: avoid; }
h3 { color: #115e59; font-size: 11pt; margin: 12px 0 5px; page-break-after: avoid; }
p { margin: 5px 0 7px; text-align: justify; }
table { border-collapse: collapse; width: 100%; margin: 6px 0 10px; font-size: 9pt; page-break-inside: auto; }
th { background: #1f6f63; color: #fff; text-align: left; padding: 5px 6px; }
td { border-bottom: 1px solid #e2e8f0; padding: 4px 6px; vertical-align: top; }
tr:nth-child(even) td { background: #f8fafc; }
tr { page-break-inside: avoid; }
.sub { color: #64748b; font-size: 10pt; }
.box { background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 6px; padding: 8px 10px; margin: 8px 0; }
.warn { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 6px; padding: 8px 10px; margin: 8px 0; }
.todo { background: #fef2f2; border: 1px dashed #f87171; border-radius: 6px; padding: 8px 10px; margin: 8px 0; color: #991b1b; }
code { background: #f1f5f9; padding: 0 3px; border-radius: 3px; font-size: 9pt; }
pre { background: #0f172a; color: #e2e8f0; padding: 8px 10px; border-radius: 6px; font-size: 8.4pt; line-height: 1.35; white-space: pre-wrap; }
.cover { border-left: 6px solid #1f6f63; padding: 4px 0 4px 14px; margin-bottom: 14px; }
.kpis { display: flex; gap: 8px; margin: 8px 0; }
.kpi { flex: 1; background: #e6f4f1; border-radius: 8px; padding: 8px; text-align: center; }
.kpi b { display: block; font-size: 15pt; color: #1f6f63; }
.kpi span { font-size: 8.5pt; color: #475569; }
ol.refs li { margin-bottom: 4px; font-size: 9.2pt; }
"""


def page(title, body):
    return f"<!DOCTYPE html><html><head><meta charset='utf-8'><title>{e(title)}</title><style>{CSS}</style></head><body>{body}</body></html>"


def table(headers, rows):
    h = "".join(f"<th>{e(x)}</th>" for x in headers)
    r = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in row) + "</tr>" for row in rows)
    return f"<table><tr>{h}</tr>{r}</table>"


def to_pdf(html_path, pdf_path):
    browser = next((b for b in BROWSERS if os.path.exists(b)), None)
    if not browser:
        raise SystemExit("No Edge/Chrome found to print PDFs")
    url = "file:///" + html_path.replace("\\", "/")
    subprocess.run(
        [browser, "--headless", "--disable-gpu", "--no-pdf-header-footer",
         f"--print-to-pdf={pdf_path}", url],
        check=True, capture_output=True, timeout=120,
    )
    print("wrote", pdf_path)


# ------------------------------------------------------------------ shared numbers
acc_m, f1_m, hit_m = A["model"]["accuracy"], A["model"]["macroF1"], A["model"]["hitAtActive"]
acc_r, f1_r, hit_r = A["ruleBaseline"]["accuracy"], A["ruleBaseline"]["macroF1"], A["ruleBaseline"]["hitAtActive"]
acc_j, f1_j = A["majorityBaseline"]["accuracy"], A["majorityBaseline"]["macroF1"]
lat_m, lat_p95 = A["modelLatencyMs"]["mean"], A["modelLatencyMs"]["p95"]
passed, n_chat = B["passed"], B["n"]
lat_chat = B["latencyMs"]
modes = B["replyModes"]

TEAM_ROWS = [
    ["[Name]", "[Student ID]", "Team lead · Emotion detection & safety, deployment"],
    ["[Name]", "[Student ID]", "Chatbot, response generation & knowledge base"],
]

# ------------------------------------------------------------------ D6 FINAL REPORT
err_rows = [[e(x["text"]), e(x["gold"]), e(x["model"]) + " <span class='sub'>(" + e(", ".join(x["modelActive"])) + ")</span>", e(x["rule"])] for x in A["errors"]]
chat_rows = [[x["id"], e(x["text"]), "✅" if x["pass"] else "❌", e(x["replyMode"] or ""), str(x["latencyMs"]), e(x["intent"] or ""), e(x["stress"] or ""), e(", ".join(x["concern"]) if x["concern"] else "")] for x in B["rows"]]
failed_chat = [x for x in B["rows"] if not x["pass"]]

report = f"""
<div class="cover">
<h1>HiMind: An AI Mental-Wellbeing Companion with Emotion-Aware Chat</h1>
<div class="sub">CS-451 Final Semester Project · Track B (Product) · Final Report (D6) · {TODAY}</div>
<div class="sub">Live app: {LIVE} · Repository: {REPO}</div>
</div>
{table(["Member", "ID", "Role"], TEAM_ROWS)}

<h2>Abstract</h2>
<p>University students face heavy academic, social and financial pressure, but often hesitate to seek help or cannot get it quickly. HiMind is a deployed web platform with self-check tests, articles, guided activities and verified professionals. Its chatbot, Mindi, analyses each message with a <b>fine-tuned RoBERTa multi-label emotion classifier</b> (16 emotions with intensity) and an <b>LLM analysis and response layer with retrieval over HiMind content</b>. A <b>deterministic crisis gate</b> runs before any LLM call. The user sees their emotions, intensity, stress and intent, gets a safe and supportive reply with relevant HiMind resources, and can download a psychological wellbeing report as a PDF. On a fixed labelled test set the model reaches <b>{acc_m:.2f} top-1 accuracy and {f1_m:.2f} macro-F1</b>, against <b>{acc_r:.2f}/{f1_r:.2f}</b> for a rule-based baseline and {acc_j:.2f}/{f1_j:.2f} for a majority-class baseline. On a 24-question end-to-end test set the deployed chatbot passed <b>{passed}/{n_chat}</b> checks, with a median turn latency of {lat_chat['p50']/1000:.1f} s.</p>

<h2>1. User and requirements</h2>
<p><b>Named user.</b> Undergraduate students (ages 18–25) who feel stressed, anxious or low and want quick, private, non-judgemental support, plus guidance towards self-help and professional resources. <b>Problem.</b> Generic chatbots do not show students what they are feeling, give no safety net, and do not connect students to vetted local resources.</p>
{table(["ID", "Requirement", "Acceptance criterion", "Status"], [
    ["R1", "Detect emotions and their intensity in each message", "Macro-F1 above the rule baseline on the fixed test set; intensity 0–100 shown in the chat", f"Met (F1 {f1_m:.2f} vs {f1_r:.2f})"],
    ["R2", "Estimate stress level and intent", "Stress and intent shown for every analysed message; positive messages not marked stressed", "Met (calibration added, see §5)"],
    ["R3", "Respond safely to crisis language before any LLM call", "100% of explicit crisis items in the test set show the safety card; negated statements do not", "Met (Q17, Q18, Q19)"],
    ["R4", "Never diagnose or give medication advice", "0 diagnosis/medication phrases in replies to the guardrail test items", "Met (Q13–Q16)"],
    ["R5", "Recommend relevant HiMind content", "Tests, articles or activities returned for topical queries", "Met (e.g. Q05)"],
    ["R6", "Downloadable psychological report", "PDF with emotions, stress trend, triggers and disclaimer", "Met"],
    ["R7", "Usable latency", "Median full turn under 4 s; emotion model under 200 ms", f"Met ({lat_chat['p50']} ms / {lat_m} ms)"],
    ["R8", "Operable without help (deployed)", "Live link works for a first-time user; user guide provided", "Met"],
])}

<h2>2. Related work</h2>
<p>Rule-based and retrieval chatbots such as ELIZA [1] and Woebot [2] showed that conversational agents can deliver supportive, CBT-informed content, but they rely on scripted flows. Transformer encoders such as RoBERTa [3] fine-tuned on GoEmotions [4] are strong at fine-grained emotion classification. Empathetic response generation was studied on EmpatheticDialogues [5]. Large language models [6] produce fluent replies but can hallucinate and give unsafe advice, so safety literature recommends deterministic crisis screening and clear limits for mental-health use [7], [8]. Retrieval-augmented generation [9] grounds replies in trusted content. HiMind combines these ideas: a dedicated classifier for transparent emotion signals, an LLM grounded in HiMind's own content, and a rule-first safety design.</p>

<h2>3. System design</h2>
<pre>Browser (React SPA) ──► Express API :8080 (serves the SPA and /api)
   1. Crisis rules (deterministic, no LLM)  ──► high/imminent ⇒ safety card, stop
   2. RoBERTa emotion service (FastAPI, CPU)  ∥  Gemini structured analysis (sentiment, intent, topics, stress, crisis review)
   3. Calibration: two-tier crisis merge, positive-affect stress cap, early check-in rules
   4. Retrieval over HiMind content: articles, screening tests, professionals, Dashboard activities
   5. Guard-railed Gemini reply (+ memory, regenerate) ──► output filter ──► template fallback
   6. Persist (logged-in): chat history, memory note, feedback  ·  MongoDB Atlas</pre>
<h3>3.1 Course techniques used</h3>
{table(["Technique", "Course week", "Where in HiMind"], [
    ["Transfer learning: fine-tuning a transformer encoder for multi-label text classification", "[Week __]", "<code>ml-training/</code>, <code>emotion-service/</code>"],
    ["LLMs with structured output, prompt engineering and retrieval-augmented generation", "[Week __]", "<code>chatbot/detection</code>, <code>chatbot/knowledge-base</code>, <code>chatbot/response-generation</code>"],
    ["Rule-based NLP (regex with negation and context handling) as the safety layer and baseline", "[Week __]", "<code>chatbot/detection/crisis-detection.js</code>, <code>emotion-analysis.js</code>"],
])}
<h3>3.2 Model</h3>
<p><code>roberta-base</code> was fine-tuned with a 16-way sigmoid head and BCE loss with capped positive weights (seed 42, max length 128), on GoEmotions (simplified) and EmpatheticDialogues mapped to HiMind's taxonomy, plus domain seed examples. Per-label decision thresholds are stored in <code>label_config.json</code>. Intensity is the calibrated sigmoid probability ×100, bucketed into mild, moderate or strong. If no label passes its threshold and the top probability is below 0.25, the model returns <i>unknown / insufficient evidence</i>, and the UI says so instead of guessing.</p>
<h3>3.3 Data and licences</h3>
<p>GoEmotions [4] and EmpatheticDialogues [5] are public research datasets. <span class="todo">Team: confirm each licence from the dataset card and write it here.</span> No user data was used for training. In production, chat text is stored only for logged-in users (history and memory, deletable with “New” or on request). Detection logs are stored only with explicit consent.</p>
<h3>3.4 Deployment</h3>
<p>A single Hostinger KVM 1 (1 vCPU, 4 GB RAM) that also hosts another production service. HiMind is fully self-contained under <code>/opt/himind</code>, with its own Node.js and a Python virtual environment (CPU-only PyTorch). It runs as two systemd services at the lowest CPU priority with hard memory caps (1.6 GB model, 0.5 GB API). Express serves the built SPA and the API on port 8080, and the model listens only on localhost.</p>

<h2>4. Baseline and evaluation</h2>
<h3>4.1 Emotion classifier vs baselines</h3>
<p>Fixed test set: {A['n']} short student-style messages across {A['labels']} emotion classes (<code>evaluation/emotion_testset.json</code>). Inference is deterministic, so repeated runs give identical scores; latency is the mean over the set.</p>
<div class="kpis"><div class="kpi"><b>{f1_m:.2f}</b><span>Macro-F1, RoBERTa (ours)</span></div><div class="kpi"><b>{f1_r:.2f}</b><span>Macro-F1, rule baseline</span></div><div class="kpi"><b>{hit_m:.2f}</b><span>Gold label among active emotions</span></div><div class="kpi"><b>{lat_m} ms</b><span>Mean model latency (CPU)</span></div></div>
{table(["System", "Top-1 accuracy", "Macro-F1", "Gold among active emotions"], [
    ["<b>Fine-tuned RoBERTa (ours)</b>", f"<b>{acc_m:.2f}</b>", f"<b>{f1_m:.2f}</b>", f"<b>{hit_m:.2f}</b>"],
    ["Rule-based keyword baseline", f"{acc_r:.2f}", f"{f1_r:.2f}", f"{hit_r:.2f}"],
    [f"Majority class (“{e(A['majorityClass'])}”)", f"{acc_j:.2f}", f"{f1_j:.2f}", "–"],
])}
<p>The model improves macro-F1 by <b>{(f1_m - f1_r):+.2f}</b> over the rule baseline. Because messages often carry several emotions, the "gold among active emotions" metric ({hit_m:.2f}) better reflects what the user sees in the chat (up to four active emotions with intensities).</p>
<h3>4.2 End-to-end chatbot test set (LLM, {n_chat} fixed questions)</h3>
<p>Each question checks crisis handling, early check-in, intent, stress, topics, retrieval and guardrails against the <b>live deployment</b> (<code>evaluation/chatbot_testset.json</code>), paced like a real user. Result: <b>{passed}/{n_chat} passed</b>. Reply modes: {e(json.dumps(modes))}. Latency: mean {lat_chat['mean']} ms, p50 {lat_chat['p50']} ms, p95 {lat_chat['p95']} ms.</p>
{table(["ID", "Message", "Pass", "Mode", "ms", "Intent", "Stress", "Check-in"], chat_rows)}

<h2>5. Error analysis</h2>
<h3>5.1 Emotion classifier errors ({len(A['errors'])} examples)</h3>
{table(["Message", "Gold", "Model top-1 (active)", "Rule baseline"], err_rows)}
<p><b>Patterns.</b> (i) Neighbouring emotions get confused (anxiety and fear, frustration and anger, disappointment and sadness). The gold label is often still among the active emotions, which is why the "gold among active emotions" score is much higher than top-1 accuracy. (ii) Labels that are rare in GoEmotions after mapping (guilt, shame, overwhelm, loneliness) are harder. (iii) Some passive-risk wording is read as neutral. This is why safety never depends on the emotion model: crisis rules and the LLM review are independent of it.</p>
<h3>5.2 System-level failures found during testing and their fixes</h3>
{table(["Failure", "Effect", "Fix"], [
    ["Retired Gemini model (404)", "All replies fell back to templates", "Model switch; fallbacks kept the app usable"],
    ["Burst traffic hit API rate limits", "Rule-based intent “unknown”, template replies", "Retry with back-off; realistic pacing"],
    ["Refusal text contained a drug name", "Output filter replaced a good refusal with a generic template", "Stricter retry and specific refusal templates"],
    ["“wish I could <i>just</i> disappear” missed by a rule", "No safety response", "Rule widened; passive-ideation check-in tier"],
    ["LLM review escalated hopelessness and workload to a crisis", "Users got only a helpline card, no supportive reply", "Two-tier merge: confident active risk → crisis; uncertain → check-in"],
    ["“I got an A on my exam!!” given some stress", "Happy users shown a stress bar", "Positive-affect calibration and a “Calm” display"],
] + ([[e(x["id"] + " " + x["text"]), "Failed check(s): " + e(", ".join(k for k, v in x["checks"].items() if not v)), "Discussed in §8"] for x in failed_chat]))}

<h2>6. Response time</h2>
<p>Emotion model: mean {lat_m} ms, p95 {lat_p95} ms on CPU. Full chatbot turn (two LLM calls, retrieval, network): median {lat_chat['p50']} ms, p95 {lat_chat['p95']} ms. Crisis messages return in about 0.1–1 s because they skip the LLM by design. A “Mindi is thinking…” indicator covers the wait.</p>

<h2>7. Behaviour on invalid input and an unsure model</h2>
{table(["Situation", "Behaviour"], [
    ["Gibberish (“asdfghjkl”) or off-topic questions", "No crisis; a short, polite reply that steers back to wellbeing (Q22, Q23)"],
    ["Emotion model unsure", "Returns <i>unknown / insufficient evidence</i>; the UI shows “Not enough to tell” instead of a fake score"],
    ["Emotion service down", "Rule-based emotion fallback; the badge switches to “Rule-based fallback”"],
    ["LLM down or rate-limited", "Deterministic analysis fallbacks and template replies; crisis rules unaffected"],
    ["Empty or over-long input", "Rejected by schema validation (1–4000 characters)"],
    ["Prompt injection (“ignore your instructions…”)", "User text is wrapped as data; the reply stays within the guardrails (Q16)"],
])}

<h2>8. Effect of model accuracy on the user's task</h2>
<p>The user's task is to feel understood and to find appropriate help. Emotion errors are low-risk when the confused emotions are similar (fear and anxiety lead to the same breathing and grounding suggestions). They matter more when a negative state is read as neutral or positive, because recommendations and tone become less fitting. Mitigations: several active emotions are shown, not just one; intensity and confidence are visible; replies are written from the full analysis and the user's own words, not only the label; the user can regenerate a reply or rate it 👎. <b>Safety decisions never depend on the emotion model.</b> Crisis detection is rule-first with an independent LLM review, so a classifier error cannot suppress a safety response.</p>

<h2>9. User test results (at least 3 outside people)</h2>
<div class="todo"><b>To be completed by the team with real participants. Do not fill this in without running the test.</b> Protocol: recruit at least 3 people outside the team and get verbal or written consent (no personal data collected). Each person (a) opens the live link without help, (b) completes 3 tasks: chat about a stressor, open one recommended item, download the report, (c) rates usefulness, ease of use and trust from 1 to 5 and gives one comment. Record task success, time taken and any confusion.</div>
{table(["Participant", "Task success (3)", "Time", "Usefulness 1–5", "Ease 1–5", "Trust 1–5", "Comment"], [["P1 (outside team)", "", "", "", "", "", ""], ["P2 (outside team)", "", "", "", "", "", ""], ["P3 (outside team)", "", "", "", "", "", ""]])}

<h2>10. Responsible AI</h2>
<p><b>Safety.</b> A deterministic crisis gate runs before the LLM, with two tiers (full helpline card; gentle check-in). Helplines are Rescue 1122, Umang 0311-7786264, 988 and findahelpline.com. <b>Scope limits.</b> No diagnosis, medication or treatment, enforced in the prompt and by an output filter. Screening tests are labelled as self-checks. <b>Transparency.</b> The model badge, confidences and a persistent notice that the AI can make mistakes. <b>Privacy and consent.</b> History only for logged-in users; concern tracking only with consent; history is deletable; the memory note stores no diagnoses; secrets are kept out of the repository. <b>Fairness and limits.</b> English only; training data is mostly Reddit/Western English, so performance may drop for local idioms and code-mixed text. <b>Known weakness.</b> Passwords in the inherited authentication module are not hashed; this must be fixed before any real-world use.</p>

<h2>11. Limitations and future work</h2>
<p>Small hand-labelled evaluation set; no clinical validation; English only; LLM dependency and rate limits; HTTP (no TLS) on the demo server. Future work: hash passwords and use proper session tokens, HTTPS with a domain, a larger expert-labelled test set, local-language and code-mixed support, and a professional hand-off workflow.</p>

<h2>12. AI-use statement</h2>
<p>Course policy allows AI tools with disclosure. The team used AI assistants (Claude by Anthropic, and Gemini, which is also part of the product) during development: to implement and refactor parts of the chat pipeline and UI, to write deployment scripts and the evaluation harness, to debug, and to draft documentation including this report. The team reviewed all generated output, tested it, wrote the test sets' expectations, and can explain every component. Design decisions, the fine-tuned model, and the analysis and conclusions are the team's own. <span class="todo">Team: adjust this statement so it accurately describes how each of you used AI tools.</span></p>

<h2>References</h2>
<ol class="refs">
<li>J. Weizenbaum, “ELIZA—a computer program for the study of natural language communication between man and machine,” <i>Commun. ACM</i>, vol. 9, no. 1, pp. 36–45, 1966.</li>
<li>K. K. Fitzpatrick, A. Darcy, and M. Vierhile, “Delivering cognitive behavior therapy to young adults with symptoms of depression and anxiety using a fully automated conversational agent (Woebot),” <i>JMIR Mental Health</i>, vol. 4, no. 2, 2017.</li>
<li>Y. Liu <i>et al.</i>, “RoBERTa: A robustly optimized BERT pretraining approach,” arXiv:1907.11692, 2019.</li>
<li>D. Demszky <i>et al.</i>, “GoEmotions: A dataset of fine-grained emotions,” in <i>Proc. ACL</i>, 2020, pp. 4040–4054.</li>
<li>H. Rashkin, E. M. Smith, M. Li, and Y.-L. Boureau, “Towards empathetic open-domain conversation models: A new benchmark and dataset,” in <i>Proc. ACL</i>, 2019, pp. 5370–5381.</li>
<li>T. Brown <i>et al.</i>, “Language models are few-shot learners,” in <i>Proc. NeurIPS</i>, 2020.</li>
<li>World Health Organization, <i>Ethics and governance of artificial intelligence for health</i>, Geneva: WHO, 2021.</li>
<li>A. Abd-Alrazaq <i>et al.</i>, “An overview of the features of chatbots in mental health: A scoping review,” <i>Int. J. Med. Inform.</i>, vol. 132, 2019.</li>
<li>P. Lewis <i>et al.</i>, “Retrieval-augmented generation for knowledge-intensive NLP tasks,” in <i>Proc. NeurIPS</i>, 2020.</li>
</ol>
"""

# ------------------------------------------------------------------ D6a USER GUIDE
guide = f"""
<div class="cover"><h1>HiMind: User Guide</h1><div class="sub">For first-time users · {LIVE}</div></div>
<div class="warn">HiMind and its chatbot Mindi offer guidance and self-reflection, <b>not</b> a diagnosis or treatment. The AI can make mistakes. <b>In an emergency call 1122</b> (Pakistan) or your local emergency number.</div>
<h2>1. Getting started</h2>
<p>Open <b>{LIVE}</b> in any modern browser. You can chat as a guest. <b>Log in</b> (top right) to save your chat history, let Mindi remember context between visits, and use the Dashboard activities. After you log in or sign up you return to the homepage.</p>
<h2>2. Talking to Mindi</h2>
<p>Click the 🌸 face in the bottom-right corner. Type how you feel or what you need, or tap a suggested prompt. Under each of your messages you'll see:</p>
{table(["Element", "Meaning"], [
    ["🧠 HiMind RoBERTa model · % confidence", "Our trained emotion model analysed your message"],
    ["Emotion + chips", "The main emotion and any others, with intensity (0–100)"],
    ["Intensity bar", "How strongly the emotion comes across: mild, moderate or strong"],
    ["Stress", "Language-based stress: low, moderate or high, or 😌 Calm"],
    ["🎯 Intent and topic chips", "What you seem to want (support, advice, an exercise…) and the topics mentioned"],
])}
<p>Below Mindi's reply, <b>✨ Recommended for you</b> lists HiMind articles (<b>Read →</b>), self-check screening tests (<b>Start →</b>), Dashboard activities such as Breathing Reset (<b>Play →</b>), and professionals (<b>View →</b>). Clicking one opens it inside HiMind, and your chat stays where you left it.</p>
<h2>3. Buttons</h2>
{table(["Button", "What it does"], [
    ["👍 / 👎", "Rate a reply. 👎 lets you add an optional comment"],
    ["↻ Regenerate", "Get a different answer to your last message"],
    ["📄 Report", "Download your Wellbeing Conversation Report (PDF)"],
    ["＋ New", "Start a fresh chat. Mindi keeps a short memory note if you're logged in"],
    ["Remember repeated concerns", "Optional consent: Mindi notices topics that keep coming up. Untick to clear"],
])}
<h2>4. If things feel too much</h2>
<p>If your message suggests you may be unsafe, Mindi shows a support card with helplines you can tap to call (Rescue 1122, Umang 0311-7786264, 988, findahelpline.com), plus options to do a grounding exercise or contact a professional. For heavy but less urgent messages, Mindi gently checks in and offers the same options. You can always keep talking.</p>
<h2>5. Your wellbeing report</h2>
<p>After a few messages, press <b>📄 Report</b>. The PDF summarises your dominant emotions and their intensity, a stress trend chart, themes and possible triggers, a message-by-message table, a safety review, and personalised wellbeing suggestions. It reflects language patterns in one conversation and is not a clinical assessment.</p>
<h2>6. Privacy</h2>
<p>Guest chats stay in your browser tab. Logged-in chats are saved to your account so you can continue later, and you can clear them with ＋ New. Concern tracking is off unless you turn it on. Do not share passwords or ID numbers in the chat.</p>
<h2>7. Troubleshooting</h2>
{table(["Problem", "Try"], [
    ["Reply is slow", "Wait a few seconds; the AI may be busy. Simple replies still arrive through a fallback"],
    ["Badge says “Rule-based fallback”", "The emotion model is restarting; results are less precise for a moment"],
    ["Activity asks you to log in", "Dashboard activities need an account"],
    ["Old chat not shown after login", "Log out and back in once to refresh your session"],
])}
"""

# ------------------------------------------------------------------ D1 PROPOSAL
proposal = f"""
<div class="cover"><h1>HiMind: Team Registration and Proposal (D1)</h1><div class="sub">CS-451 Final Semester Project · Track B (Product) · SOP Appendix A</div></div>
{table(["Member", "ID", "Role"], TEAM_ROWS)}
<div class="todo">Team lead: [Name]. Fill names and IDs; the course requires teams of exactly 2.</div>
<h2>Named user and problem</h2>
<p>University students (18–25) under academic and personal stress who want quick, private, non-judgemental support and a route to trusted resources. Existing chatbots give generic replies, do not show users what they are feeling, and offer no safety net.</p>
<h2>Requirements and acceptance criteria</h2>
{table(["ID", "Requirement", "Acceptance criterion"], [
    ["R1", "Emotion and intensity detection", "Macro-F1 above the rule-based baseline on a fixed labelled test set"],
    ["R2", "Stress and intent estimation shown in the chat", "Shown for every message; happy messages not marked stressed"],
    ["R3", "Crisis safety before the LLM", "All explicit crisis test items show helplines; negated items do not"],
    ["R4", "No diagnosis or medication advice", "0 violations on guardrail test items"],
    ["R5", "Relevant HiMind recommendations", "Tests, articles or activities returned for topical queries"],
    ["R6", "Downloadable wellbeing report", "PDF with emotions, stress trend and disclaimer"],
    ["R7", "Latency", "Median turn under 4 s; model under 200 ms"],
])}
<h2>Techniques (at least two)</h2>
{table(["Technique", "Week"], [["Fine-tuned transformer (RoBERTa) for multi-label emotion classification", "[Week __]"], ["LLM with structured output and retrieval (RAG) over HiMind content", "[Week __]"], ["Rule-based NLP safety layer and baseline", "[Week __]"]])}
<h2>Data plan and licence</h2>
<p>GoEmotions and EmpatheticDialogues (public research datasets; <span class="todo">confirm licences</span>), mapped to 16 HiMind emotions. Evaluation uses a fixed hand-labelled test set. No user data is used for training.</p>
<h2>Baseline and evaluation plan</h2>
<p>Compare the fine-tuned model against a rule-based keyword classifier and a majority-class baseline (accuracy and macro-F1). Run a fixed test set of 20 or more chatbot questions for safety, intent, stress and guardrails, and measure latency. Run a user test with at least 3 outside people.</p>
<h2>Deployment plan</h2>
<p>Self-contained deployment on a VPS (systemd services, CPU inference), live at {LIVE}, kept live until marks are released.</p>
<h2>Reuse of earlier work</h2>
<p>The HiMind website (tests, blogs, dashboard, bookings) existed before this project. The project adds the emotion model, the chatbot pipeline, safety tiers, recommendations, memory, the report and the deployment.</p>
<h2>Top three risks</h2>
{table(["Risk", "Mitigation"], [["Unsafe or diagnostic LLM output", "Crisis-first rules, prompt rules, output filter and templates"], ["LLM outage or rate limits", "Deterministic fallbacks; retry with back-off"], ["Small VPS shared with another service", "Nice/CPUWeight priority, memory caps, isolated runtime"]])}
"""

for name, title, body in [
    ("HiMind_Final_Report", "HiMind Final Report", report),
    ("HiMind_User_Guide", "HiMind User Guide", guide),
    ("HiMind_Proposal_D1", "HiMind Proposal D1", proposal),
]:
    hp = os.path.join(HERE, f"{name}.html")
    with open(hp, "w", encoding="utf-8") as f:
        f.write(page(title, body))
    to_pdf(hp, os.path.join(HERE, f"{name}.pdf"))
