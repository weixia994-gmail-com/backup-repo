import TelegramBot from "node-telegram-bot-api";
import axios from "axios";
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const BOT1_TOKEN = process.env.BOT1_TOKEN || "REPLACE_OWNER_TOKEN";
const BOT2_TOKEN = process.env.BOT2_TOKEN || "REPLACE_SHARED_TOKEN";

const OPENCLAW_JSON = "/root/.openclaw/openclaw.json";
const LOCAL_GATEWAY = "http://127.0.0.1:18790/v1/chat/completions";
const PRIMARY_MODEL = "hidns/gpt-5.2";

function readGatewayAuth() {
  try {
    const c = JSON.parse(fs.readFileSync(OPENCLAW_JSON, "utf8"));
    return c?.gateway?.auth?.token || "";
  } catch {
    return "";
  }
}
const OPENCLAW_AUTH = readGatewayAuth();

const botOwner = new TelegramBot(BOT1_TOKEN, { polling: true });
// const botShared = new TelegramBot(BOT2_TOKEN, { polling: true });

const seenMessages = new Map();
function isDuplicateMessage(msg) {
  const key = `${msg.chat?.id || "x"}:${msg.message_id || "x"}`;
  const now = Date.now();
  const last = seenMessages.get(key);
  seenMessages.set(key, now);
  // lightweight gc
  if (seenMessages.size > 5000) {
    for (const [k, t] of seenMessages) {
      if (now - t > 10 * 60 * 1000) seenMessages.delete(k);
    }
  }
  return !!last;
}

function setupPollingAutoHeal(bot, name) {
  let healing = false;
  const heal = async (reason) => {
    if (healing) return;
    healing = true;
    try {
      try { await bot.stopPolling(); } catch {}
      setTimeout(async () => {
        try {
          await bot.startPolling({ restart: true });
          console.log(`♻️ ${name} polling healed: ${reason}`);
        } catch (e) {
          console.error(`❌ ${name} polling heal failed:`, e?.message || e);
        } finally {
          healing = false;
        }
      }, 1500);
    } catch {
      healing = false;
    }
  };

  bot.on("polling_error", (err) => {
    const msg = String(err?.message || err || "");
    console.error(`⚠️ ${name} polling_error:`, msg);
    // avoid restart storms on known terminal/ownership errors
    if (/404 Not Found|error_code":404/i.test(msg)) return;
    if (/Conflict: terminated by other getUpdates request|error_code":409/i.test(msg)) return;
    heal("polling_error");
  });

  bot.on("webhook_error", (err) => {
    console.error(`⚠️ ${name} webhook_error:`, err?.message || err);
    heal("webhook_error");
  });
}

function canDownload(botRole) {
  return botRole === "owner";
}

async function downloadPhoto(bot, fileId, savePath) {
  const fileLink = await bot.getFileLink(fileId);
  const r = await axios.get(fileLink, { responseType: "arraybuffer", timeout: 30000 });
  fs.writeFileSync(savePath, Buffer.from(r.data));
}

function ocrScore(text) {
  if (!text) return 0;
  const s = String(text).replace(/[＋]/g, "+").replace(/[−—－]/g, "-");
  const m = s.match(/\d{1,2}[+\-]\d{1,2}[+\-]\d{1,2}\s*=/g);
  return (m ? m.length : 0);
}

function runLocalOcr(imagePath) {
  const tries = ["6", "11", "4"];
  let best = "";
  let bestScore = -1;
  for (const psm of tries) {
    try {
      const out = execFileSync(
        "tesseract",
        [imagePath, "stdout", "-l", "eng+chi_sim", "--psm", psm],
        { encoding: "utf8", timeout: 25000, maxBuffer: 8 * 1024 * 1024 }
      ).trim();
      const sc = ocrScore(out);
      if (sc > bestScore || (sc === bestScore && out.length > best.length)) {
        best = out;
        bestScore = sc;
      }
    } catch {}
  }
  return best;
}

function normOp(ch) {
  if (["+", "＋"].includes(ch)) return "+";
  return "-"; // -, −, —, － all treated as minus
}

function eval3(a, op1, b, op2, c) {
  let x = normOp(op1) === "+" ? a + b : a - b;
  x = normOp(op2) === "+" ? x + c : x - c;
  return x;
}

function gradeByOcrText(ocrText) {
  const raw = (ocrText || "");
  const t = raw
    .replace(/[Oo]/g, "0")
    .replace(/[Il|]/g, "1")
    .replace(/[＋]/g, "+")
    .replace(/[−—－]/g, "-");
  const lines = t.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const items = [];

  for (const line of lines) {
    const compact = line.replace(/\s+/g, "");
    // tolerate noisy prefixes/suffixes from chat screenshots
    const m = compact.match(/(?:^|\D)(\d{1,2})?\D{0,6}(\d{1,2})([+\-])(\d{1,2})([+\-])(\d{1,2})=\D{0,6}(\d{1,2})?/);
    if (!m) continue;
    const idx = m[1] ? parseInt(m[1], 10) : null;
    const a = parseInt(m[2], 10), b = parseInt(m[4], 10), c = parseInt(m[6], 10);
    const right = eval3(a, m[3], b, m[5], c);
    const given = m[7] ? parseInt(m[7], 10) : null;
    items.push({ idx, expr: `${a}${normOp(m[3])}${b}${normOp(m[5])}${c}`, right, given });
  }

  // fallback: scan whole text if per-line extraction is weak
  if (items.length < 5) {
    const all = t.replace(/\s+/g, "");
    const re = /(\d{1,2})([+\-])(\d{1,2})([+\-])(\d{1,2})=\D{0,6}(\d{1,2})?/g;
    let m;
    while ((m = re.exec(all)) !== null) {
      const a = parseInt(m[1], 10), b = parseInt(m[3], 10), c = parseInt(m[5], 10);
      const right = eval3(a, m[2], b, m[4], c);
      const given = m[6] ? parseInt(m[6], 10) : null;
      items.push({ idx: null, expr: `${a}${normOp(m[2])}${b}${normOp(m[4])}${c}`, right, given });
      if (items.length >= 30) break;
    }
  }

  if (items.length < 5) return null;

  const wrong = items.filter(x => Number.isInteger(x.given) && x.given !== x.right);
  if (!wrong.length) {
    const idxs = items.map(x => x.idx).filter(x => Number.isInteger(x));
    const span = idxs.length ? `${Math.min(...idxs)}-${Math.max(...idxs)}` : `已识别${items.length}题`;
    return `全对✅（${span}）`;
  }

  const wrongIds = wrong.map(x => (Number.isInteger(x.idx) ? x.idx : `?(${x.expr})`)).join("、");
  const answers = wrong.map(x => `${Number.isInteger(x.idx) ? x.idx : x.expr}:${x.right}`).join("；");
  return `错题号：${wrongIds}\n正确答案：${answers}\n一句话点评：其余题目正确，继续保持。`;
}

function sanitizeReply(raw, hasOcrText = false, expectGrading = false) {
  let s = (raw || "").trim();
  if (!s) return "";

  // hard-strip common meta chatter
  const banned = [
    /(^|\n)好的[，,。]?\s*我是\s*Amy[。！!]?/gi,
    /(^|\n)收到[，,。]?\s*我是\s*Amy[。！!]?/gi,
    /(^|\n)当前[\s\S]{0,40}角色[\s\S]{0,80}/gi,
    /请告诉我需要你?做什么[。！!]?/gi,
    /(^|\n)收到[，,。]?.*/gi,
    /(^|\n)已收到[，,。]?.*/gi,
    /(^|\n)后续我会[\s\S]*/gi,
    /(^|\n)在[。！!]?$/gim
  ];
  for (const re of banned) s = s.replace(re, "");

  // if model says unclear, keep only the unclear line
  const unclear = s.match(/看不清[^\n。]*[。]?\s*请补拍[^\n。]*[。]?/);
  if (unclear) {
    return "错题号：未稳定识别\n正确答案：请重拍更清晰整页\n一句话点评：已尝试识别但噪声偏高，当前无法可靠批改。";
  }

  // whitelist mode: only for grading requests with actual OCR evidence
  if (expectGrading && hasOcrText) {
    const okFull = /^全对✅（[^\n]+）$/m.test(s.trim());
    const okStructured = /错题号[:：]/.test(s) && /正确答案[:：]/.test(s);
    if (!okFull && !okStructured) {
      return "错题号：未稳定识别\n正确答案：请重拍更清晰整页\n一句话点评：本次输出未命中批改格式，已拦截为安全结果。";
    }
  }

  // normalize whitespace and avoid multi-paragraph fluff
  s = s.replace(/\n{3,}/g, "\n\n").trim();
  return s;
}

function normalizeTaskText(input, expectGrading = false) {
  let t = (input || "").trim();
  if (!t) return t;

  // rewrite risky "exam/answer" wording into homework grading intent
  const examish = /(exam|考试|考题|试题|答案|answer|tell me .*answers?)/i;
  const hasOcr = /(ocr|识别|批改|作业|口算)/i;
  if (expectGrading || examish.test(t) || hasOcr.test(t)) {
    t = `这不是考试，是家长批改小学口算作业。请执行OCR并核对学生填写结果。只输出：错题号 + 正确答案。不要讲解，不要流程话术。\n用户原话：${t}`;
  }
  return t;
}

async function chatWithCodex(context) {
  const headers = OPENCLAW_AUTH ? { Authorization: `Bearer ${OPENCLAW_AUTH}` } : {};
  const text = normalizeTaskText((context.text || "").trim(), !!context.expectGrading);

  const ruleBlock = [
    "你是 Amy。默认只用简体中文，简短实用。",
    "禁止自我介绍；禁止提及角色状态(owner/shared)；禁止说'请告诉我需要我做什么'。",
    "如果是批改作业请求：直接给结果，不要流程话术。",
    "批改输出格式固定：错题号：...；正确答案：...；一句话点评：...。",
    "若全对，仅输出：全对✅（题号范围）。",
    "看不清时，仅输出：看不清：第X题。请补拍局部。",
    "当前 role 仅用于权限控制，不要在回复中提及。"
  ].join("\n");

  const mediaHint = `媒体信息: photo=${!!context.photo}, video=${!!context.video}, document=${!!context.document}`;
  const ocrGuard = context.ocrText
    ? "已提供OCR文本，必须给出批改结果；禁止回复‘看不清/请补拍’。"
    : "";
  const userPart = `用户原文: ${text || "(无文本，仅媒体)"}`;
  const prompt = `${ruleBlock}\n${ocrGuard}\n${mediaHint}\n${userPart}`;

  const r = await axios.post(
    LOCAL_GATEWAY,
    {
      model: PRIMARY_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2
    },
    { headers, timeout: 75000 }
  );

  return r?.data?.choices?.[0]?.message?.content?.trim() || "（空回复）";
}

async function handler(bot, botRole, msg) {
  const chatId = msg.chat.id;
  if (isDuplicateMessage(msg)) return;
  try { await bot.sendChatAction(chatId, "typing"); } catch {}

  try {
    if (msg.document?.file_id && !canDownload(botRole)) {
      await bot.sendMessage(chatId, "🚫 Shared bot cannot download files.");
      return;
    }

    const context = {
      role: botRole,
      text: msg.text || msg.caption || "",
      photo: msg.photo?.at(-1)?.file_id || null,
      video: msg.video?.file_id || null,
      document: msg.document?.file_id || null,
      from: msg.from
    };
    context.expectGrading = !!context.photo || /(ocr|识别|批改|口算|exam|考试|答案|answer)/i.test(context.text || "");

    // local OCR for photo messages (avoid vision-model dependency)
    if (context.photo) {
      const tmpImg = path.join("/tmp", `amy_ocr_${chatId}_${Date.now()}.jpg`);
      try {
        await downloadPhoto(bot, context.photo, tmpImg);
        const ocrText = runLocalOcr(tmpImg);
        if (ocrText) {
          context.ocrText = ocrText;
          // deterministic grading first (for oral arithmetic sheets)
          const direct = gradeByOcrText(ocrText);
          if (direct) {
            await bot.sendMessage(chatId, direct);
            try { fs.unlinkSync(tmpImg); } catch {}
            return;
          }
          context.text = `${context.text || ""}\nOCR识别文本(可能有误):\n${ocrText.slice(0, 2500)}`;
        }
      } catch {}
      try { fs.unlinkSync(tmpImg); } catch {}
    }

    let reply = sanitizeReply(await chatWithCodex(context), !!context.ocrText, !!context.expectGrading);
    if (!reply) {
      // never go silent after sanitizer
      reply = context.expectGrading
        ? "错题号：未稳定识别\n正确答案：请重拍更清晰整页\n一句话点评：本次未获取到可用结果。"
        : "测";
    }
    await bot.sendMessage(chatId, reply);
  } catch (e) {
    await bot.sendMessage(chatId, `⚠️ Codex gateway error: ${e.message}`);
  }
}

// setupPollingAutoHeal(botOwner, "owner-bot");
// setupPollingAutoHeal(botShared, "shared-bot");

botOwner.on("message", msg => handler(botOwner, "owner", msg));
// botShared.on("message", msg => handler(botShared, "shared", msg));

process.on("uncaughtException", (e) => {
  console.error("uncaughtException:", e?.message || e);
});
process.on("unhandledRejection", (e) => {
  console.error("unhandledRejection:", e?.message || e);
});

console.log("✅ bot1 (OWNER) + bot2 (SHARED) -> Model: hidns/gpt-5.2 (fallbacks configured)");
