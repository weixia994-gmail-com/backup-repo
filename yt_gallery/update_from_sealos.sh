#!/bin/bash
# YouTube Gallery 自动更新脚本
# 用法：./update_from_sealos.sh

SEALOS_HOST="tcp.usw-1.sealos.app"
SEALOS_PORT="34000"
SEALOS_USER="claw"
SEALOS_PASS="This-is-1-dog"
REMOTE_PATH="/var/tmp/yt_gallery/index.html"
LOCAL_DIR="/root/.openclaw/workspace/yt_gallery"

echo "🎵 正在从 Sealos 更新 YouTube Gallery..."

# 创建本地目录（如果不存在）
mkdir -p "$LOCAL_DIR"

# 下载最新文件
sshpass -p "$SEALOS_PASS" scp -o StrictHostKeyChecking=no -P "$SEALOS_PORT" \
  "$SEALOS_USER@$SEALOS_HOST:$REMOTE_PATH" \
  "$LOCAL_DIR/index.html"

if [ $? -eq 0 ]; then
    # 统计视频数量
    VIDEO_COUNT=$(grep -c '"id":' "$LOCAL_DIR/index.html")
    echo "✅ 更新完成！"
    echo "📊 视频总数：$VIDEO_COUNT 首"
    echo "📁 文件位置：$LOCAL_DIR/index.html"
else
    echo "❌ 更新失败，请检查网络连接和 SSH 凭据"
    exit 1
fi
