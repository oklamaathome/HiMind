#!/usr/bin/env bash
# HiMind VPS setup — SELF-CONTAINED, shares the box with the FBR POS relay.
#  * Does NOT touch Docker, Caddy, ports 80/443, apt packages, system Node/Python.
#  * Everything lives in /opt/himind (own Node binary, own Python via uv).
#  * Two systemd services at lowest CPU priority with hard memory caps.
#  * Public URL: http://<ip>:8080
# Usage (as hisaab, passwordless sudo): bash /opt/himind/deploy/setup-vps.sh <public-ip>
set -euo pipefail
APP=/opt/himind
PUB="${1:?pass the VPS public IP}"
PORT=8080
RUN_USER="$(whoami)"
log() { echo -e "\n==> $*"; }

log "Swap safety net (only if the server has none)"
if [ -z "$(swapon --show --noheadings)" ]; then
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile >/dev/null && sudo swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

log "Private Node.js in $APP/node"
if [ ! -x "$APP/node/bin/node" ]; then
  NODE_TGZ=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | awk '/linux-x64.tar.xz$/{print $2}')
  curl -fsSL "https://nodejs.org/dist/latest-v22.x/$NODE_TGZ" -o /tmp/node.tar.xz
  mkdir -p "$APP/node" && tar -xJf /tmp/node.tar.xz -C "$APP/node" --strip-components=1 && rm /tmp/node.tar.xz
fi
export PATH="$APP/node/bin:$PATH"
node -v

log "Private Python (uv) + CPU-only torch for the emotion model"
if [ ! -x "$APP/bin/uv" ]; then
  curl -LsSf https://astral.sh/uv/install.sh | env UV_INSTALL_DIR="$APP/bin" UV_NO_MODIFY_PATH=1 sh >/dev/null
fi
cd "$APP/emotion-service"
[ -x .venv/bin/python ] || "$APP/bin/uv" venv --python 3.12 .venv
"$APP/bin/uv" pip install --python .venv/bin/python -q torch --index-url https://download.pytorch.org/whl/cpu
"$APP/bin/uv" pip install --python .venv/bin/python -q fastapi "uvicorn[standard]" transformers huggingface_hub pydantic safetensors
if [ ! -s model/model.safetensors ]; then
  .venv/bin/python -c "from huggingface_hub import snapshot_download; snapshot_download('Alina07Amir/himind-emotion-roberta', local_dir='model')"
fi

log "Node dependencies"
cd "$APP/chatbot" && npm ci --omit=dev --no-audit --no-fund --loglevel=error
cd "$APP/backend" && npm ci --omit=dev --no-audit --no-fund --loglevel=error

log "Production .env"
cd "$APP"
setkv() { grep -q "^$1=" .env && sed -i "s#^$1=.*#$1=$2#" .env || echo "$1=$2" >> .env; }
setkv PORT "$PORT"
setkv EMOTION_SERVICE_URL "http://127.0.0.1:8000"
setkv EMOTION_SERVICE_TIMEOUT_MS "6000"
setkv CORS_ORIGINS "http://$PUB:$PORT"
setkv SERVE_FRONTEND_DIR "../frontend/dist"
chmod 600 .env

log "systemd services (Nice=19, low CPUWeight, MemoryMax caps)"
sudo tee /etc/systemd/system/himind-emotion.service >/dev/null <<UNIT
[Unit]
Description=HiMind emotion model (RoBERTa, CPU)
After=network.target

[Service]
User=$RUN_USER
WorkingDirectory=$APP/emotion-service
Environment=EMOTION_MODEL_PATH=./model TORCH_NUM_THREADS=1 OMP_NUM_THREADS=1 HF_HUB_OFFLINE=1 TOKENIZERS_PARALLELISM=false
ExecStart=$APP/emotion-service/.venv/bin/uvicorn app:app --host 127.0.0.1 --port 8000 --workers 1
Nice=19
CPUWeight=10
MemoryHigh=1300M
MemoryMax=1600M
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT

sudo tee /etc/systemd/system/himind-api.service >/dev/null <<UNIT
[Unit]
Description=HiMind web + API (Express)
After=network.target himind-emotion.service

[Service]
User=$RUN_USER
WorkingDirectory=$APP/backend
Environment=NODE_ENV=production HIMIND_START=1 HOST=0.0.0.0
ExecStart=$APP/node/bin/node server.js
Nice=10
CPUWeight=20
MemoryMax=500M
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
UNIT

sudo systemctl daemon-reload
sudo systemctl enable himind-emotion himind-api >/dev/null 2>&1
sudo systemctl restart himind-emotion himind-api

log "Firewall: allow only port $PORT (existing rules untouched)"
if sudo ufw status | grep -q "Status: active"; then sudo ufw allow "$PORT/tcp" >/dev/null; fi

log "Health checks"
for i in $(seq 1 60); do curl -sf 127.0.0.1:8000/health | grep -q '"ok"' && break; sleep 3; done
curl -s 127.0.0.1:8000/health; echo
sleep 2; curl -s "127.0.0.1:$PORT/api/health"; echo
log "Done: http://$PUB:$PORT"
