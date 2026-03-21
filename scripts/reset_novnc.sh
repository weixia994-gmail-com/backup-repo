#!/usr/bin/env bash
set -euo pipefail

# Hard reset the whole noVNC chain on :99
# - Xvfb :99
# - x0vncserver :5901
# - websockify :6080 (Apache reverse-proxy /novnc)
# - fresh Chrome launch (optional, separate script)

export DISPLAY=:99

echo "[reset] Killing existing GUI stack..."
# stop chrome
pkill -TERM -f 'google-chrome-stable' 2>/dev/null || true
pkill -TERM -x chrome 2>/dev/null || true
sleep 1
pkill -KILL -f 'google-chrome-stable' 2>/dev/null || true
pkill -KILL -x chrome 2>/dev/null || true

# stop websockify
pkill -f 'websockify.*:6080' 2>/dev/null || true
pkill -f 'websockify.* 6080 ' 2>/dev/null || true

# stop VNC server(s)
pkill -TERM -f 'x0vncserver.*:99' 2>/dev/null || true
pkill -TERM -f 'X0tigervnc.*5901' 2>/dev/null || true
sleep 1
pkill -KILL -f 'x0vncserver.*:99' 2>/dev/null || true
pkill -KILL -f 'X0tigervnc.*5901' 2>/dev/null || true

# stop Xvfb
task_pids=$(pgrep -f 'Xvfb :99' || true)
if [ -n "${task_pids:-}" ]; then
  kill -TERM $task_pids 2>/dev/null || true
  sleep 1
  kill -KILL $task_pids 2>/dev/null || true
fi

# stop any old screen sessions we own for these names
screen -S xvfb99 -X quit 2>/dev/null || true
screen -S vnc99 -X quit 2>/dev/null || true
screen -S ws99 -X quit 2>/dev/null || true

mkdir -p /root/.vnc
if [ ! -f /root/.vnc/passwd ]; then
  echo "[reset] ERROR: /root/.vnc/passwd missing (VNC password file)" >&2
  exit 2
fi

echo "[reset] Starting Xvfb :99 ..."
screen -dmS xvfb99 bash -lc 'exec Xvfb :99 -screen 0 1920x1080x24 -nolisten tcp -ac'

# Wait for X socket
for i in $(seq 1 30); do
  [ -S /tmp/.X11-unix/X99 ] && break
  sleep 0.2
done
[ -S /tmp/.X11-unix/X99 ] || { echo "[reset] ERROR: Xvfb did not start" >&2; exit 3; }

echo "[reset] Starting x0vncserver :5901 (localhost only) ..."
screen -dmS vnc99 bash -lc 'exec /usr/bin/x0vncserver -display :99 -rfbport 5901 -PasswordFile /root/.vnc/passwd -SecurityTypes VncAuth -localhost yes -verbose'

# Wait for VNC port
for i in $(seq 1 40); do
  ss -ltn 2>/dev/null | grep -q ':5901' && break
  sleep 0.25
done
ss -ltn 2>/dev/null | grep -q ':5901' || { echo "[reset] ERROR: VNC port 5901 not listening" >&2; exit 4; }

# Ensure apache running (best-effort)
if ! pgrep -x apache2 >/dev/null 2>&1; then
  echo "[reset] Starting apache2 ..."
  apache2ctl start 2>/dev/null || true
fi

echo "[reset] Starting websockify :6080 via /usr/local/bin/novnc-up ..."
screen -dmS ws99 bash -lc 'exec /usr/local/bin/novnc-up'

sleep 1

echo "[reset] Status:"
ss -ltnp 2>/dev/null | egrep '(:5901|:6080)' || true

echo "[reset] Done. noVNC should be reachable at: http://[your-ip]/novnc/vnc.html"
