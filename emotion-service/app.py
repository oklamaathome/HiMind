import json
import os
from contextlib import asynccontextmanager
from typing import List, Optional

import torch
from fastapi import FastAPI, HTTPException
from huggingface_hub import hf_hub_download
from pydantic import BaseModel, Field
from transformers import AutoModelForSequenceClassification, AutoTokenizer

MODEL_PATH = os.getenv("EMOTION_MODEL_PATH", "./model")
MAX_LENGTH = int(os.getenv("EMOTION_MAX_LENGTH", "128"))
DEFAULT_THRESHOLD = float(os.getenv("EMOTION_DEFAULT_THRESHOLD", "0.35"))
UNKNOWN_CUTOFF = float(os.getenv("EMOTION_UNKNOWN_CUTOFF", "0.25"))

POSITIVE_EMOTIONS = {"happiness", "relief"}
NEGATIVE_EMOTIONS = {
    "sadness",
    "anger",
    "fear",
    "anxiety",
    "loneliness",
    "frustration",
    "guilt",
    "shame",
    "hopelessness",
    "overwhelm",
    "disappointment",
}

state = {}

# Small VPS (1 vCPU): keep torch from oversubscribing threads.
torch.set_num_threads(int(os.getenv("TORCH_NUM_THREADS", "1")))


def load_label_config(model_path: str, id2label: dict) -> dict:
    config_path = os.path.join(model_path, "label_config.json")
    if not os.path.isfile(config_path) and "/" in model_path:
        try:
            config_path = hf_hub_download(repo_id=model_path, filename="label_config.json")
        except Exception:
            config_path = ""
    if config_path and os.path.isfile(config_path):
        with open(config_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data.get("thresholds", {})
    return {label: DEFAULT_THRESHOLD for label in id2label.values()}


@asynccontextmanager
async def lifespan(app: FastAPI):
    device = "cuda" if torch.cuda.is_available() else "cpu"
    tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_PATH)
    model.to(device)
    model.eval()
    # Warm-up so the first real request is fast.
    with torch.no_grad():
        model(**tokenizer("warm up", return_tensors="pt").to(device))

    thresholds = load_label_config(MODEL_PATH, model.config.id2label)
    state["device"] = device
    state["tokenizer"] = tokenizer
    state["model"] = model
    state["thresholds"] = thresholds
    yield
    state.clear()


app = FastAPI(title="HiMind Emotion Service", version="1.0.0", lifespan=lifespan)


class PredictRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000)


class EmotionItem(BaseModel):
    emotion: str
    intensityScore: int
    intensityLevel: str
    confidence: float
    evidence: List[str]
    sourceType: str = "current"


class PredictResponse(BaseModel):
    primary: str
    secondary: List[str]
    mixed: bool
    status: str
    confidence: float
    evidence: List[str]
    emotions: List[EmotionItem]


def prob_to_intensity_level(score: int) -> str:
    if score >= 67:
        return "strong"
    if score >= 34:
        return "moderate"
    return "mild"


@app.get("/health")
def health():
    return {
        "status": "ok" if "model" in state else "loading",
        "model_path": MODEL_PATH,
        "device": state.get("device"),
        "model": "himind-emotion-roberta (fine-tuned RoBERTa, 16 emotions)",
    }


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    if "model" not in state:
        raise HTTPException(status_code=503, detail="Model is not loaded yet.")

    tokenizer = state["tokenizer"]
    model = state["model"]
    device = state["device"]
    thresholds = state["thresholds"]

    inputs = tokenizer(
        req.text,
        return_tensors="pt",
        truncation=True,
        max_length=MAX_LENGTH,
    ).to(device)

    with torch.no_grad():
        logits = model(**inputs).logits[0]
        probs = torch.sigmoid(logits).cpu().tolist()

    scored = []
    for idx, prob in enumerate(probs):
        label = model.config.id2label[idx]
        thresh = thresholds.get(label, DEFAULT_THRESHOLD)
        scored.append((label, float(prob), float(thresh)))

    scored.sort(key=lambda x: x[1], reverse=True)
    active = [(lbl, p) for lbl, p, t in scored if p >= t]

    if not active:
        top_label, top_prob, _ = scored[0]
        if top_prob < UNKNOWN_CUTOFF:
            return PredictResponse(
                primary="unknown",
                secondary=[],
                mixed=False,
                status="insufficient_evidence",
                confidence=round(top_prob, 4),
                evidence=[],
                emotions=[],
            )
        active = [(top_label, top_prob)]
        status = "ambiguous"
    else:
        status = "detected"

    # Prefer non-neutral emotions if any non-neutral emotion is active
    non_neutral = [(lbl, p) for lbl, p in active if lbl != "neutral"]
    ordered = non_neutral if non_neutral else active

    primary_label, primary_prob = ordered[0]
    secondary_labels = [lbl for lbl, _ in ordered[1:4] if lbl != "neutral"]

    active_set = {lbl for lbl, _ in ordered}
    has_pos = bool(active_set & POSITIVE_EMOTIONS)
    has_neg = bool(active_set & NEGATIVE_EMOTIONS)
    mixed = (has_pos and has_neg) or len(secondary_labels) > 0

    emotions_list = []
    for lbl, p in ordered[:4]:
        intensity_score = max(1, min(100, round(p * 100)))
        emotions_list.append(
            EmotionItem(
                emotion=lbl,
                intensityScore=intensity_score,
                intensityLevel=prob_to_intensity_level(intensity_score),
                confidence=round(p, 4),
                evidence=[],
                sourceType="current",
            )
        )

    return PredictResponse(
        primary=primary_label,
        secondary=secondary_labels,
        mixed=mixed,
        status=status,
        confidence=round(primary_prob, 4),
        evidence=[],
        emotions=emotions_list,
    )
