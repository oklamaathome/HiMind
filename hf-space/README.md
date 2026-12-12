---
title: HiMind Emotion Recognition
emoji: 🧠
colorFrom: indigo
colorTo: purple
sdk: docker
app_port: 7860
pinned: false
---

# HiMind Emotion Recognition Demo & API

Interactive demo and FastAPI inference endpoint for [`Alina07Amir/himind-emotion-roberta`](https://huggingface.co/Alina07Amir/himind-emotion-roberta), trained on GoEmotions + EmpatheticDialogues mapped to HiMind's 16 active mental-wellbeing emotion categories.

## API Endpoints
- `GET /health` — Service health check
- `POST /predict` — Accepts `{"text": "..."}` and returns HiMind `EmotionSchema` JSON (`primary`, `secondary`, `mixed`, `status`, `confidence`, `emotions[]`).
