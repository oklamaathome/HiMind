$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (-not $env:HF_HOME) {
    $env:HF_HOME = if (Test-Path "D:\") { "D:\.hf_cache" } else { Join-Path $PSScriptRoot ".hf_cache" }
}
if (-not $env:EMOTION_MODEL_PATH) {
    $env:EMOTION_MODEL_PATH = if (Test-Path (Join-Path $PSScriptRoot "model\config.json")) { "./model" } else { "Alina07Amir/himind-emotion-roberta" }
}
Write-Host "Starting HiMind Emotion Service on http://127.0.0.1:8000 (model: $env:EMOTION_MODEL_PATH)..."
& ".\.venv\Scripts\uvicorn.exe" app:app --host 0.0.0.0 --port 8000
