#!/usr/bin/env bash
set -euo pipefail

XRAY_BIN="${XRAY_BIN:-/usr/local/bin/xray}"
XRAY_CONFIG="${XRAY_CONFIG:-/root/.xray/config.json}"
LOG_DIR="${LOG_DIR:-/root/.openclaw/workspace/logs}"
LOG_FILE="$LOG_DIR/xray-keepalive.log"

mkdir -p "$LOG_DIR"

now() { date -u '+%Y-%m-%dT%H:%M:%SZ'; }
log() { echo "[$(now)] $*" >> "$LOG_FILE"; }

if [[ ! -x "$XRAY_BIN" ]]; then
  log "ERROR: xray binary not executable at $XRAY_BIN"
  exit 1
fi

if [[ ! -f "$XRAY_CONFIG" ]]; then
  log "ERROR: xray config not found at $XRAY_CONFIG"
  exit 1
fi

if pgrep -f "^$XRAY_BIN( |$)" >/dev/null 2>&1; then
  exit 0
fi

log "xray not running, starting..."
nohup "$XRAY_BIN" -config="$XRAY_CONFIG" >> "$LOG_DIR/xray.log" 2>&1 &
sleep 1
if pgrep -f "^$XRAY_BIN( |$)" >/dev/null 2>&1; then
  log "xray started successfully"
else
  log "ERROR: failed to start xray"
  exit 1
fi
