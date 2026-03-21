#!/usr/bin/env bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
sudo apt-get update -y
sudo apt-get install -y docker.io docker-compose
if ! pgrep -x dockerd >/dev/null 2>&1; then
  nohup sudo dockerd >/tmp/dockerd.log 2>&1 &
fi
for i in {1..30}; do
  if docker version >/dev/null 2>&1; then break; fi
  sleep 2
done
docker version || true
