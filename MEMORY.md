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

## LanceDB Operational Iron Rules
- **Dual-Layer Memory Storage (IRON LAW):** 每次遇到坑/经验，必须立即写入 LanceDB 两层记忆：
  1) **Technical layer**（`category=fact`, `importance=0.8`）
     - 模板：`Pitfall:[symptom]. Cause:[root cause]. Fix:[solution]. Prevention:[how to avoid]`
  2) **Principle layer**（`category=decision`, `importance=0.85`）
     - 模板：`Decision principle ([tag]):[behavioral rule]. Trigger:[when it applies]. Action:[what to do]`
- **强制校验：** 每次 `memory_store` 后，立刻用锚点关键词 `memory_recall` 验证可检索。
- **失败重写：** 若召回不到，必须重写并重新存储。
- **禁止跳步：** 两层都“已存储 + 已验证”之前，不得进入下一个话题。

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
