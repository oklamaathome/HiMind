$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

Write-Host "1/3 Starting HiMind Emotion Model (FastAPI on port 8000)..."
Start-Process powershell -WorkingDirectory (Join-Path $root "emotion-service") -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", ".\start-local.ps1"

Write-Host "2/3 Starting HiMind Backend (Express on port 5000)..."
Start-Process powershell -WorkingDirectory (Join-Path $root "backend") -ArgumentList "-NoExit", "-Command", "node server.js"

Write-Host "3/3 Starting HiMind Frontend (Vite on port 5173)..."
Start-Process powershell -WorkingDirectory (Join-Path $root "frontend") -ArgumentList "-NoExit", "-Command", "cmd /c npm run dev"

Start-Sleep -Seconds 5
Start-Process "http://localhost:5173"
Write-Host "All services launched! Browser opening http://localhost:5173"
