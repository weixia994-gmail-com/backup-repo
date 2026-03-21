#!/usr/bin/env bash
set -e

export DISPLAY=:99

VNC_PORT=5901
WS_PORT=6080

echo "[reset] kill chrome/websockify/vnc/xvfb/openbox"

pkill -TERM -u browser -f /opt/google/chrome/chrome 2>/dev/null || true
pkill -TERM -f 'google-chrome-stable' 2>/dev/null || true
sleep 1
pkill -KILL -u browser -f /opt/google/chrome/chrome 2>/dev/null || true
pkill -KILL -f 'google-chrome-stable' 2>/dev/null || true

pkill -f "websockify.*:${WS_PORT}" 2>/dev/null || true
pkill -f "websockify.* ${WS_PORT} " 2>/dev/null || true

pkill -TERM -f 'x0vncserver.*:99' 2>/dev/null || true
pkill -TERM -f 'X0tigervnc.*5901' 2>/dev/null || true
sleep 1
pkill -KILL -f 'x0vncserver.*:99' 2>/dev/null || true
pkill -KILL -f 'X0tigervnc.*5901' 2>/dev/null || true

pkill -TERM -f 'openbox --sm-disable' 2>/dev/null || true
sleep 0.5
pkill -KILL -f 'openbox --sm-disable' 2>/dev/null || true

pids=$(pgrep -f 'Xvfb :99' || true)
if [ -n "${pids}" ]; then
  kill -TERM ${pids} 2>/dev/null || true
  sleep 1
  kill -KILL ${pids} 2>/dev/null || true
fi

screen -S xvfb99 -X quit 2>/dev/null || true
screen -S wm99 -X quit 2>/dev/null || true
screen -S vnc99 -X quit 2>/dev/null || true
screen -S ws99 -X quit 2>/dev/null || true
screen -S chrome99 -X quit 2>/dev/null || true

mkdir -p /root/.vnc
[ -f /root/.vnc/passwd ] || { echo "[reset] missing /root/.vnc/passwd" >&2; exit 2; }

echo "[reset] start Xvfb"
screen -dmS xvfb99 bash -lc 'exec Xvfb :99 -screen 0 1920x1080x24 -nolisten tcp -ac'

for i in $(seq 1 30); do
  [ -S /tmp/.X11-unix/X99 ] && break
  sleep 0.2
done
[ -S /tmp/.X11-unix/X99 ] || { echo "[reset] Xvfb failed" >&2; exit 3; }

# Start a real WM so _NET_* works
echo "[reset] start openbox WM"
screen -dmS wm99 bash -lc 'export DISPLAY=:99; exec openbox --sm-disable'

sleep 0.8

echo "[reset] start x0vncserver"
screen -dmS vnc99 bash -lc 'export DISPLAY=:99; exec /usr/bin/x0vncserver -display :99 -rfbport 5901 -PasswordFile /root/.vnc/passwd -SecurityTypes VncAuth -localhost yes -verbose'

for i in $(seq 1 40); do
  ss -ltn 2>/dev/null | grep -q ":${VNC_PORT}" && break
  sleep 0.25
done
ss -ltn 2>/dev/null | grep -q ":${VNC_PORT}" || { echo "[reset] VNC failed" >&2; exit 4; }

# Ensure Apache alive (best-effort)
if ! pgrep -x apache2 >/dev/null 2>&1; then
  apache2ctl start 2>/dev/null || true
fi

echo "[reset] start websockify"
screen -dmS ws99 bash -lc 'exec /usr/local/bin/novnc-up'

sleep 1

# Start chrome as non-root browser user
id -u browser >/dev/null 2>&1 || useradd -m -s /bin/bash browser
mkdir -p /home/browser/chrome-profile
chown -R browser:browser /home/browser/chrome-profile

# kill any lock files that can block startup
rm -f /home/browser/chrome-profile/SingletonLock /home/browser/chrome-profile/SingletonSocket /home/browser/chrome-profile/SingletonCookie 2>/dev/null || true

echo "[reset] start Chrome (single-tab, low-mem)"
screen -dmS chrome99 bash -lc "su - browser -c 'export DISPLAY=:99; exec /usr/bin/google-chrome-stable --lang=en-US --disable-dev-shm-usage --user-data-dir=/home/browser/chrome-profile --no-first-run --disable-extensions --disable-sync --disable-component-update --disable-background-networking --disable-breakpad --disable-default-apps --disable-gpu --use-gl=swiftshader --renderer-process-limit=1 --process-per-site --window-size=1280,720 https://grok.com/imagine'"

sleep 4

echo "[reset] ports:" 
ss -ltnp 2>/dev/null | egrep "(:${VNC_PORT}|:${WS_PORT})" || true

echo "[reset] noVNC: http://[your-ip]/novnc/vnc.html"

# quick screenshot for verification
export DISPLAY=:99
import -window root /tmp/after_reset_openbox.png
ls -lh /tmp/after_reset_openbox.png
free -m
