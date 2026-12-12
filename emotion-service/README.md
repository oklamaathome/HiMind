# HiMind Emotion Microservice (FastAPI)

Serves the fine-tuned GoEmotions + EmpatheticDialogues `roberta-base` model for HiMind's `detection.service.js`.

## Local Setup

1. Train and export your model using `../ml-training/himind_emotion_training_colab.ipynb`.
2. Either:
   - Extract `himind-emotion-export.zip` into `./model`, **or**
   - Set `EMOTION_MODEL_PATH=your-username/himind-emotion-roberta` (Hugging Face Hub).
3. Install dependencies and run:
   ```bash
   pip install -r requirements.txt
   uvicorn app:app --host 0.0.0.0 --port 8000
   ```
4. Set `EMOTION_SERVICE_URL=http://localhost:8000` in `himind/.env`.
