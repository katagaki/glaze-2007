import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { respond, makeTitle, chunkReply, reason, memoryIntent, RULE_COUNT } from "./bot.js";
import { oldIcon } from "./oldicons.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "127.0.0.1";
const DATA_DIR = path.join(here, "data");
const MAX_BODY_BYTES = 2 * 1024 * 1024;

const STATIC_FILES = {
  "/": ["public/index.html", "text/html; charset=utf-8"],
  "/app.css": ["public/app.css", "text/css; charset=utf-8"],
  "/sloppy.css": ["public/sloppy.css", "text/css; charset=utf-8"],
  "/slop.css": ["public/slop.css", "text/css; charset=utf-8"],
  "/slop.js": ["public/slop.js", "text/javascript; charset=utf-8"],
  "/app.js": ["public/app.js", "text/javascript; charset=utf-8"],
  "/emoji-icons.js": ["public/emoji-icons.js", "text/javascript; charset=utf-8"],
  "/ads.css": ["public/ads.css", "text/css; charset=utf-8"],
  "/ads.js": ["public/ads.js", "text/javascript; charset=utf-8"],
  "/ja.js": ["public/ja.js", "text/javascript; charset=utf-8"],
  "/art.js": ["public/art.js", "text/javascript; charset=utf-8"],
  "/portal.js": ["public/portal.js", "text/javascript; charset=utf-8"],
  "/portal.css": ["public/portal.css", "text/css; charset=utf-8"],
  "/extras.js": ["public/extras.js", "text/javascript; charset=utf-8"],
  "/extras.css": ["public/extras.css", "text/css; charset=utf-8"],
  "/wap.js": ["public/wap.js", "text/javascript; charset=utf-8"],
  "/wap.css": ["public/wap.css", "text/css; charset=utf-8"],
  "/retro.js": ["public/retro.js", "text/javascript; charset=utf-8"],
  "/retro.css": ["public/retro.css", "text/css; charset=utf-8"],
  "/toolbar.js": ["public/toolbar.js", "text/javascript; charset=utf-8"],
  "/toolbar.css": ["public/toolbar.css", "text/css; charset=utf-8"],
  "/vendor/marked.js": ["node_modules/marked/lib/marked.umd.js", "text/javascript; charset=utf-8"],
  "/vendor/purify.js": ["node_modules/dompurify/dist/purify.min.js", "text/javascript; charset=utf-8"],
  "/vendor/highlight.js": ["node_modules/@highlightjs/cdn-assets/highlight.min.js", "text/javascript; charset=utf-8"],
  "/vendor/hl-light.css": ["node_modules/@highlightjs/cdn-assets/styles/github.min.css", "text/css; charset=utf-8"],
  "/vendor/hl-dark.css": ["node_modules/@highlightjs/cdn-assets/styles/github-dark.min.css", "text/css; charset=utf-8"],
  "/fonts/inter.woff2": ["node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "font/woff2"],
  "/fonts/space-grotesk.woff2": ["node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2", "font/woff2"],
  "/fonts/plus-jakarta-sans.woff2": ["node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", "font/woff2"],
  "/fonts/jetbrains-mono.woff2": ["node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", "font/woff2"],
  "/fonts/instrument-serif.woff2": ["node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", "font/woff2"],
  "/fonts/instrument-serif-italic.woff2": ["node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", "font/woff2"],
};

const conversations = new Map();
const generating = new Set();

async function loadConversations() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  for (const name of await fs.readdir(DATA_DIR)) {
    if (!name.endsWith(".json")) continue;
    try {
      const conv = JSON.parse(await fs.readFile(path.join(DATA_DIR, name), "utf8"));
      if (conv && typeof conv.id === "string" && Array.isArray(conv.messages)) conversations.set(conv.id, conv);
    } catch (err) {
      console.error(`Skipping unreadable conversation file ${name}:`, err.message);
    }
  }
}

const MEMORY_FILE = path.join(DATA_DIR, "memory.json");
const MAX_MEMORIES = 100;
let memories = [];
let memoryQueue = Promise.resolve();

async function loadMemories() {
  try {
    const data = JSON.parse(await fs.readFile(MEMORY_FILE, "utf8"));
    if (Array.isArray(data.memories)) memories = data.memories.filter((m) => m && typeof m.text === "string" && typeof m.id === "string");
  } catch {
    memories = [];
  }
}

function saveMemories() {
  const snapshot = JSON.stringify({ memories }, null, 2);
  memoryQueue = memoryQueue.then(async () => {
    const tmp = `${MEMORY_FILE}.tmp`;
    await fs.writeFile(tmp, snapshot);
    await fs.rename(tmp, MEMORY_FILE);
  }).catch((err) => console.error("Failed to save memories:", err.message));
  return memoryQueue;
}

function addMemory(text, source = "chat") {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, 300);
  if (!clean) return null;
  const existing = memories.find((m) => m.text.toLowerCase() === clean.toLowerCase());
  if (existing) return existing;
  const key = clean.match(/^your name is /i) ? "name" : null;
  if (key) memories = memories.filter((m) => !/^your name is /i.test(m.text));
  const memory = { id: crypto.randomUUID(), text: clean, source, createdAt: new Date().toISOString() };
  memories.unshift(memory);
  memories = memories.slice(0, MAX_MEMORIES);
  return memory;
}

const saveQueues = new Map();
function saveConversation(conv) {
  const previous = saveQueues.get(conv.id) ?? Promise.resolve();
  const next = previous.then(async () => {
    if (!conversations.has(conv.id)) return;
    const file = path.join(DATA_DIR, `${conv.id}.json`);
    const tmp = `${file}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(conv));
    await fs.rename(tmp, file);
  }).catch((err) => console.error(`Failed to save conversation ${conv.id}:`, err));
  saveQueues.set(conv.id, next);
  return next;
}

async function deleteConversation(id) {
  conversations.delete(id);
  await (saveQueues.get(id) ?? Promise.resolve());
  saveQueues.delete(id);
  await fs.rm(path.join(DATA_DIR, `${id}.json`), { force: true });
}

function summary(conv) {
  return { id: conv.id, title: conv.title, createdAt: conv.createdAt, updatedAt: conv.updatedAt };
}

function newConversation() {
  const now = new Date();
  const conv = {
    id: crypto.randomUUID(),
    title: "新しいチャット",
    titleGenerated: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    messages: [],
  };
  conversations.set(conv.id, conv);
  return conv;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const STYLES = new Set(["slop", "classic", "slay"]);
const REASONING_DELAY = { low: 150, medium: 220, high: 280, max: 360 };
const startedAt = Date.now();

function messageText(m) {
  return m.role === "user" ? m.content : m.content.filter((b) => b.type === "text").map((b) => b.text).join("");
}

function stats() {
  let messages = 0, replies = 0, totalMs = 0, timed = 0, thumbsUp = 0, thumbsDown = 0;
  for (const conv of conversations.values()) {
    for (const m of conv.messages) {
      messages++;
      if (m.role !== "assistant") continue;
      replies++;
      if (Number.isFinite(m.elapsedMs)) { totalMs += m.elapsedMs; timed++; }
      if (m.rating === "up") thumbsUp++;
      if (m.rating === "down") thumbsDown++;
    }
  }
  return {
    conversations: conversations.size,
    messages,
    replies,
    avgReplyMs: timed ? Math.round(totalMs / timed) : null,
    thumbsUp,
    thumbsDown,
    rules: RULE_COUNT,
    memories: memories.length,
    storageBytes: [...conversations.values()].reduce((n, c) => n + JSON.stringify(c).length, 0) + JSON.stringify(memories).length,
  };
}

function search(query) {
  const q = query.toLowerCase();
  const results = [];
  for (const conv of [...conversations.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))) {
    let snippet = null;
    if (!conv.title.toLowerCase().includes(q)) {
      for (const m of conv.messages) {
        const text = messageText(m);
        const at = text.toLowerCase().indexOf(q);
        if (at === -1) continue;
        const start = Math.max(0, at - 40);
        snippet = `${start > 0 ? "…" : ""}${text.slice(start, at + q.length + 60).replace(/\s+/g, " ")}${at + q.length + 60 < text.length ? "…" : ""}`;
        break;
      }
      if (snippet === null) continue;
    }
    results.push({ ...summary(conv), snippet });
    if (results.length >= 20) break;
  }
  return results;
}

async function streamReply(req, res, conv, body) {
  if (generating.has(conv.id)) return sendJson(res, 409, { error: "A reply is already being generated in this conversation." });

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const truncateAt = body.truncateAt;
  if (truncateAt !== undefined && (!Number.isInteger(truncateAt) || truncateAt < 0 || truncateAt > conv.messages.length)) {
    return sendJson(res, 400, { error: "Invalid truncateAt." });
  }
  const kept = truncateAt === undefined ? conv.messages : conv.messages.slice(0, truncateAt);
  if (!text && kept.at(-1)?.role !== "user") return sendJson(res, 400, { error: "Message text is required." });
  if (text.length > 200_000) return sendJson(res, 413, { error: "Message is too long." });

  generating.add(conv.id);
  conv.messages = kept;
  if (text) conv.messages.push({ id: crypto.randomUUID(), role: "user", content: text, createdAt: new Date().toISOString() });
  conv.updatedAt = new Date().toISOString();
  const firstUser = conv.messages.find((m) => m.role === "user");
  if (!conv.titleGenerated && firstUser) conv.title = makeTitle(firstUser.content);
  await saveConversation(conv);

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  const send = (event, data) => {
    if (!res.writableEnded && !res.destroyed) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };
  send("start", { conversation: { ...summary(conv), messages: conv.messages } });

  const abort = new AbortController();
  res.on("close", () => { if (!res.writableEnded) abort.abort(); });

  send("title", { title: conv.title });

  const replyStartedAt = Date.now();
  const style = STYLES.has(body.style) ? body.style : "slop";
  const userName = typeof body.userName === "string" ? body.userName.trim().slice(0, 40) : "";
  const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const personal = {
    style,
    webSearch: body.webSearch === true,
    userName,
    memoryEnabled: body.memory !== false,
    persona: ["pirate", "corporate", "shakespeare", "genz", "butler"].includes(body.persona) ? body.persona : null,
    emoji: [0, 1, 2, 3].includes(body.emoji) ? body.emoji : 2,
    askBack: body.askBack === true,
    signoff: str(body.signoff, 60),
    instructions: str(body.instructions, 500),
    about: str(body.about, 500),
  };
  let memoryResult = null;
  const intent = text ? memoryIntent(text) : null;
  if (intent) {
    if (!personal.memoryEnabled) {
      memoryResult = intent.passive ? null : { disabled: true };
    } else if (intent.add) {
      const added = addMemory(intent.add);
      memoryResult = added ? { added: added.text, passive: intent.passive === true } : null;
    } else if (intent.forget) {
      const needle = intent.forget.toLowerCase();
      const gone = memories.filter((m) => m.text.toLowerCase().includes(needle));
      memories = memories.filter((m) => !gone.includes(m));
      memoryResult = { forgot: gone.length ? gone.map((m) => m.text) : null };
      if (!gone.length) memoryResult.forgot = null, memoryResult.missing = true;
    }
    if (memoryResult && !memoryResult.disabled) {
      await saveMemories();
      send("memory", { memories, result: memoryResult });
    }
  }
  let reply;
  try {
    reply = await respond(conv.messages, { ...personal, memoryResult, memories: memories.map((m) => m.text) });
  } catch (err) {
    console.error("Bot failed:", err);
    reply = "Sorry, something went wrong while I was thinking of a reply.";
  }
  const level = Object.hasOwn(REASONING_DELAY, body.reasoning) ? body.reasoning : "off";
  let thinking = "";
  let thinkingMs = 0;
  if (level !== "off") {
    const thinkingStartedAt = Date.now();
    for (const line of reason(conv.messages, level, { ...personal, memories: personal.memoryEnabled ? memories.map((m) => m.text) : [] })) {
      for (const chunk of chunkReply(`${thinking ? "\n" : ""}${line}`)) {
        if (abort.signal.aborted) break;
        thinking += chunk;
        send("thinking", { text: chunk });
        await sleep(REASONING_DELAY[level] / 12 + Math.random() * 15);
      }
      if (abort.signal.aborted) break;
      await sleep(REASONING_DELAY[level] + Math.random() * 200);
    }
    thinkingMs = Date.now() - thinkingStartedAt;
  }
  let partialText = "";
  if (!abort.signal.aborted) await sleep(250 + Math.random() * 350);
  for (const chunk of chunkReply(reply)) {
    if (abort.signal.aborted) break;
    partialText += chunk;
    send("text", { text: chunk });
    await sleep(15 + Math.random() * 35);
  }

  let assistant = null;
  const stopped = abort.signal.aborted;
  const finalText = stopped ? partialText : reply;
  if (finalText.trim() && conversations.has(conv.id)) {
    assistant = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: [...(thinking ? [{ type: "thinking", thinking }] : []), { type: "text", text: finalText }],
      stopReason: stopped ? "stopped" : "end_turn",
      style,
      reasoning: level,
      ...(thinking ? { thinkingMs } : {}),
      elapsedMs: Date.now() - replyStartedAt,
      createdAt: new Date().toISOString(),
    };
    conv.messages.push(assistant);
    conv.updatedAt = new Date().toISOString();
    await saveConversation(conv);
  }
  generating.delete(conv.id);

  if (assistant && !stopped) send("done", { message: assistant, elapsedMs: assistant.elapsedMs });
  if (!res.writableEnded) res.end();
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error("Request body too large."), { status: 413 });
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    return value && typeof value === "object" ? value : {};
  } catch {
    throw Object.assign(new Error("Invalid JSON body."), { status: 400 });
  }
}

async function serveStatic(res, pathname) {
  const icon = pathname.match(/^\/icons\/([a-z0-9-]{1,64})\.svg$/);
  if (icon) {
    try {
      const data = await fs.readFile(path.join(here, "node_modules/lucide-static/icons", `${icon[1]}.svg`));
      res.writeHead(200, { "Content-Type": "image/svg+xml", "Cache-Control": "max-age=3600" });
      return res.end(data);
    } catch {
      return sendJson(res, 404, { error: "Not found." });
    }
  }
  const old = pathname.match(/^\/oldicons\/([a-z0-9-]{1,64})\.svg$/);
  if (old) {
    const svg = await oldIcon(old[1], here);
    if (!svg) return sendJson(res, 404, { error: "Not found." });
    res.writeHead(200, { "Content-Type": "image/svg+xml", "Cache-Control": "no-cache" });
    return res.end(svg);
  }
  const entry = STATIC_FILES[pathname];
  if (!entry) return sendJson(res, 404, { error: "Not found." });
  try {
    const data = await fs.readFile(path.join(here, entry[0]));
    res.writeHead(200, { "Content-Type": entry[1], "Cache-Control": "no-cache" });
    res.end(data);
  } catch {
    sendJson(res, 500, { error: "Failed to read file." });
  }
}

async function handle(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const parts = url.pathname.split("/").filter(Boolean);

  if (parts[0] !== "api") {
    if (req.method !== "GET" && req.method !== "HEAD") return sendJson(res, 405, { error: "Method not allowed." });
    return serveStatic(res, url.pathname);
  }

  if (req.method !== "GET" && req.headers["content-type"]?.split(";")[0].trim() !== "application/json") {
    return sendJson(res, 415, { error: "Expected application/json." });
  }

  if (parts.length === 2 && parts[1] === "health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, uptimeSeconds: Math.round((Date.now() - startedAt) / 1000), generating: generating.size });
  }
  if (parts.length === 2 && parts[1] === "stats" && req.method === "GET") return sendJson(res, 200, stats());
  if (parts.length === 2 && parts[1] === "search" && req.method === "GET") {
    const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
    return sendJson(res, 200, q ? search(q) : []);
  }

  if (parts[1] === "memory") {
    if (parts.length === 2 && req.method === "GET") return sendJson(res, 200, memories);
    if (parts.length === 2 && req.method === "POST") {
      const body = await readJson(req);
      if (typeof body.text !== "string" || !body.text.trim()) return sendJson(res, 400, { error: "Memory text is required." });
      const memory = addMemory(body.text, "settings");
      await saveMemories();
      return sendJson(res, 201, memory);
    }
    if (parts.length === 2 && req.method === "DELETE") {
      const count = memories.length;
      memories = [];
      await saveMemories();
      return sendJson(res, 200, { ok: true, deleted: count });
    }
    if (parts.length === 3 && req.method === "DELETE") {
      const before = memories.length;
      memories = memories.filter((m) => m.id !== parts[2]);
      if (memories.length === before) return sendJson(res, 404, { error: "Memory not found." });
      await saveMemories();
      return sendJson(res, 200, { ok: true });
    }
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  if (parts.length === 2 && parts[1] === "conversations") {
    if (req.method === "GET") {
      const list = [...conversations.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(summary);
      return sendJson(res, 200, list);
    }
    if (req.method === "POST") {
      const conv = newConversation();
      await saveConversation(conv);
      return sendJson(res, 201, conv);
    }
    if (req.method === "DELETE") {
      if (generating.size) return sendJson(res, 409, { error: "Stop all replies before deleting everything." });
      const ids = [...conversations.keys()];
      for (const id of ids) await deleteConversation(id);
      return sendJson(res, 200, { ok: true, deleted: ids.length });
    }
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  if (parts[1] === "conversations" && parts[2]) {
    const conv = conversations.get(parts[2]);
    if (!conv) return sendJson(res, 404, { error: "Conversation not found." });

    if (parts.length === 3) {
      if (req.method === "GET") return sendJson(res, 200, { ...conv, generating: generating.has(conv.id) });
      if (req.method === "PATCH") {
        const body = await readJson(req);
        const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : "";
        if (!title) return sendJson(res, 400, { error: "Title is required." });
        conv.title = title;
        conv.titleGenerated = true;
        await saveConversation(conv);
        return sendJson(res, 200, summary(conv));
      }
      if (req.method === "DELETE") {
        if (generating.has(conv.id)) return sendJson(res, 409, { error: "Stop the reply before deleting this conversation." });
        await deleteConversation(conv.id);
        return sendJson(res, 200, { ok: true });
      }
      return sendJson(res, 405, { error: "Method not allowed." });
    }

    if (parts.length === 4 && parts[3] === "messages" && req.method === "POST") {
      return streamReply(req, res, conv, await readJson(req));
    }

    if (parts.length === 5 && parts[3] === "messages" && req.method === "PATCH") {
      const message = conv.messages.find((m) => m.id === parts[4]);
      if (!message || message.role !== "assistant") return sendJson(res, 404, { error: "Message not found." });
      const body = await readJson(req);
      if (![null, "up", "down"].includes(body.rating)) return sendJson(res, 400, { error: "Rating must be up, down or null." });
      if (body.rating) message.rating = body.rating;
      else delete message.rating;
      await saveConversation(conv);
      return sendJson(res, 200, { id: message.id, rating: message.rating ?? null });
    }
  }

  sendJson(res, 404, { error: "Not found." });
}

await loadConversations();
await loadMemories();
const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error(err);
    if (!res.headersSent) sendJson(res, err.status || 500, { error: err.status ? err.message : "Internal server error." });
    else res.end();
  });
});
server.listen(PORT, HOST, () => console.log(`Chat app running at http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`));
