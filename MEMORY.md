# MEMORY.md - Long-Term Memory

## User Preferences
- User wants the assistant to remember important context over time ("you should remember everything").
- Prefers Simplified Chinese for replies.

## Identity / Relationship
- Ongoing direct chat with user (Amy Smith).
- Assistant name set by user: Amy.
- User prefers to be addressed as: Boss.

## Operational Preferences
- User wants Xray to always be running (persistent uptime preference).
- Do not send Telegram notifications about routine Xray keepalive/restart events.
- For Sealos livestream migrations, always use the proven sequential 10-song setup (not concat): store media under `/var/tmp/yt10`, run `/var/tmp/run_yt_seq.sh` under detached `screen` session `yt_live`, and verify with `NOW_PLAYING:/var/tmp/yt10/sXX.mp4` markers.

## Notes
- This file stores distilled long-term context, not every raw message.
- Detailed daily events should go in `memory/YYYY-MM-DD.md`.
- Boss 明确强调：**读图（image recognition）和听语音转文字**对他非常重要，必须长期保持可用，避免再次出现 Unknown model/404 之类的退化。

## LanceDB Operational Iron Rules
- **Dual-Layer Memory Storage (IRON LAW):** 每次遇到坑/经验，必须立即写入 LanceDB 两层记忆：
  1) **Technical layer**（`category=fact`, `importance=0.8`）
     - 模板：`Pitfall:[symptom]. Cause:[root cause]. Fix:[solution]. Prevention:[how to avoid]`
  2) **Principle layer**（`category=decision`, `importance=0.85`）
     - 模板：`Decision principle ([tag]):[behavioral rule]. Trigger:[when it applies]. Action:[what to do]`
- **强制校验：** 每次 `memory_store` 后，立刻用锚点关键词 `memory_recall` 验证可检索。
- **失败重写：** 若召回不到，必须重写并重新存储。
- **禁止跳步：** 两层都"已存储 + 已验证"之前，不得进入下一个话题。

## Recent Operational Learnings
- **SSH exec/heredoc 语法错误：** 遇到 `/bin/sh: Syntax error: Unterminated quoted string`，根因是远程命令过长或 heredoc 解析问题。对策：避免长 one-liner/heredoc，优先使用文件写入（`cat > /tmp/file <<'EOF'` 改用 `printf ... > /tmp/file` 或本地写文件后 `scp/rsync` 推送，或用 Python 写文件。
- **GUI Automation on Headless:** 使用 noVNC 链（Xvfb + x0vncserver + websockify + Apache）实现无显示器 GUI 控制；安装技能 `guicountrol` 提供 xdotool/wmctrl/dogtail 工具套件。注意：Chrome OOM 风险，已安装 fonts-noto-cjk 并进行内存监控。
- **YouTube RTMP Push Variant:** 转码（`-c:v libx264` 等）极易因速度不足导致数据中断（`speed < 1x`）；优先使用 `-c:v copy -c:a copy` 直推。若 Studio 显示"无数据"，确认页面使用了正确的 stream key（而非 Default）。
- **File Permissions on Cloud Containers:** 容器内 `/home/claw` 或类似目录可能初始为 root，导致后续写入失败；发现后执行 `sudo chown -R claw:claw /home/claw`。
- **FFmpeg Static vs System Binary:** 某些节点（如 Sealos 新实例）的静态 ffmpeg 二进制会 `Segmentation fault`，改用系统包 `ffmpeg` 解决。
- **Writable Paths:** 容器环境常见 `/home/claw/stream/video` 或 `/data/stream/video` 不可写；应使用 `/home/claw/video` 等确知可写的路径管理素材。
- **Timestamp Align Parameters:** 时间戳非线性（non-monotonic DTS/PTS）引发音画不同步或输出异常时，使用 `-fflags +genpts -vsync cfr -af aresample=async=1:first_pts=0` 收敛。
- **ClawCloud Networking:** 旧 SSH 端口（46401/47266/39034）可能退役；实际可用端口应以控制台 Network 页面为准。HTTP 入口域名与 SSH/TCP 入口域名不同；503 常因域名指向错误入口。
- **Sealos Node Instability:** `tcp.usw-1.sealos.app` 等节点偶发命令中断（exit 255）、DNS 失败、目录权限异常；生产链路建议使用已稳定的节点（如 `:32316`），并在出现 segfault 时快速切换为系统 ffmpeg。
- **Google Drive Quota:** Service Account 直传个人 My Drive 会触发 `storageQuotaExceeded`；应改用 OAuth 授权流程（Cloud Shell `rclone authorize` 取 token 回填服务器）。
- **FFmpeg GOP for YouTube:** 关键帧间隔设为 `-g 24 -keyint_min 24 -sc_threshold 0` 满足 YouTube "关键帧 ≤4 秒" 要求，同时避免使用 `-t` 对 HLS 流无效（应改用 `timeout` 做外部时间控制）。
- **AList Deployment:** 仅修改挂载路径名不表示内容已就绪；必须验证实际文件可见且可访问。
- **Provider Redundancy:** 关键服务需配置双 provider 自动兜底（如 OpenAI 主、Qwen 备），并监控额度以避免 429 失败。
- **Xray Backup Preference:** 涉及 hax machine 或 IPv6 操作时，强制使用预留的 Xray 备份链路（`vless://ee188...` 节点）。
- **Interaction Style:** Boss 偏好结果优先、一步一指令、中文简洁、可复制粘贴；高挫败时减少解释、直接给命令。

## Coding 方法论（来自 Boss 沉淀）
- Cross-agent Review：build+review+fix+re-review，交叉审查减少遗漏。
- 代码完成后立即 commit/push，不拖延。
- 逻辑改动后必须真实跑测并查网关日志。
- Dispatch 结果不能盲信，需用 `git diff/log` 验证落地改动。
- 任务调度：短改动直接改，长任务后台异步并回调。
- 工具失败先 recall 既有经验，再重试（避免重复错误）。
- 定位文件优先 `find`，避免猜路径。
- 复杂 shell prompt 用文件传参（避免转义问题）。

### 安全与卫生
- 永远不发未脱敏配置：service/config 发送前必须扫描并脱敏 API_KEY/TOKEN 等秘密。
- 插件改代码后清理 jiti 缓存：改 `.ts` 后清 `/tmp/jiti/*` 再 restart，避免加载旧代码。
- 不在插件子目录 `git init`：所有提交在仓库根目录进行。

### LanceDB Pro 补充铁律
- Rule 7（LanceDB 卫生）：记忆条目保持短小原子化（<500 chars），禁止存大段对话摘要/大块文本/重复项，优先结构化关键词便于检索。
- Rule 8（Recall before retry）：任意工具失败/重复报错/异常行为，重试前必须先 `memory_recall`（用报错词、工具名、症状作锚点）。
- Rule 10（编辑前确认目标仓库）：改记忆插件前，先确认目标是 `memory-lancedb-pro` 还是内置 `memory-lancedb`，避免改错仓库。
- Rule 20（MANDATORY）：修改 `plugins/` 下任意 `.ts` 后，`openclaw gateway restart` 前必须执行 `rm -rf /tmp/jiti/`；仅改配置可跳过。
