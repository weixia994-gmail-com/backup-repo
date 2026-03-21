# TOOLS.md - Local Notes

Skills define _how_ tools work. This file is for _your_ specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:

- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras

- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH

- home-server → 192.168.1.100, user: admin

### TTS

- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

### Xray

- Preferred fast backup node (IPv6 hax route) saved by Boss.
- VLESS endpoint:
  - `vless://ee188be1-a17f-41c3-e45d-0f7f3bb2d66a@www.wto.org:443?encryption=none&security=tls&sni=vless.camwise.dpdns.org&insecure=1&allowInsecure=1&type=ws&host=vless.camwise.dpdns.org&path=%2F#vless01%7CppGZ.love%40xray.com`

### ClawCloud Nodes (Boss)

- `tcp.ap-northeast-1.clawcloudrun.com:46401` (login username hint: `bondip34-gmail-com`)
- `tcp.ap-northeast-1.clawcloudrun.com:47266` (user: `claw`)
- `tcp.ap-southeast-1.clawcloudrun.com:39034` (user: `claw`) ← new备用节点
- `tcp.ap-northeast-1.clawcloudrun.com:31335` (login username hint: `taitrump22-outlook-com`)
- `tcp.ap-northeast-1.clawcloudrun.com:32676` (login username hint: `amyminwise`)
- `tcp.ap-northeast-1.clawcloudrun.com:40873` (login username hint: `admin01-gensmith-dpdns-org`)
- `tcp.ap-northeast-1.clawcloudrun.com:33919` (login username hint: `alvinsmithat941-gmail-com`)
- `tcp.ap-northeast-1.clawcloudrun.com:38265` (login username hint: `rnd-al-smith-serv00`)
- `tcp.ap-northeast-1.clawcloudrun.com:42429` (login username hint: `genmini61-gmail-com`)
- `tcp.ap-northeast-1.clawcloudrun.com:41979` (login username hint: `amy-shipwise-serv0000`)
- `tcp.ap-northeast-1.clawcloudrun.com:40405` (login username hint: `sarahtaylor20250731-gmail-com`)
- `tcp.ap-northeast-1.clawcloudrun.com:36923` (login username hint: `trump20250715-outlook-com`)
- `tcp.ap-northeast-1.clawcloudrun.com:36571` (login username hint: `pamb2034-gmail-com`)
- Shared SSH credential for all above nodes:
  - `SSH_USER=claw`
  - `SSH_PASSWORD=This-is-1-dog`

### Fallback API #1 (Hidns) — Primary

- Endpoint: `https://openai.good.hidns.vip/v1/chat/completions`
- Key: `sk-B882bCwUweSeMRscoNwxZw4vxpjXmvWTLBxO5aXC7WAYhfwa`
- Models: gpt-5.2 (recommended), gpt-5.4, grok-4.1, qwen3.5, glm5, kimi-k2.5, minimax-m2.5
- Status: ✅ Tested 2026-03-15 — working, supports tool calls on gpt models

### Fallback API #2 (NVIDIA)

- Endpoint: `https://integrate.api.nvidia.com/v1/chat/completions`
- Key: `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`
- Model: `moonshotai/kimi-k2.5`
- Status: ✅ Tested and working (includes reasoning chain)

### Tavily Search

- API Key: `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`
- Endpoint: `https://api.tavily.com`
- 免费额度：1,000 请求/月
- 功能：实时搜索、网页提取、爬取、研究任务

### Firecrawl

- API Key: `fc-4236fdb37fee4a0ea527a0bebd818321`
- Endpoint: `https://api.firecrawl.dev/v2`
- 免费额度：500 credits（一次性）
- 功能：网页抓取、网站爬取、搜索、地图发现、AI 提取

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

Add whatever helps you do your job. This is your cheat sheet.
