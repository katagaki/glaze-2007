(() => {
  const realFetch = window.fetch.bind(window);
  const CONV_KEY = "glazeLocalConversations";
  const MEM_KEY = "glazeLocalMemories";
  const STYLES = new Set(["slop", "classic", "slay"]);
  const REASONING_DELAY = { low: 150, medium: 220, high: 280, max: 360 };
  const startedAt = Date.now();
  const generating = new Set();
  let mode = null;
  let botPromise = null;

  const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
  const isRemote = () => (mode ??= !LOCAL_HOSTS.has(location.hostname) ? Promise.resolve(false) : realFetch("/api/health", { cache: "no-store" })
    .then((r) => r.ok && (r.headers.get("content-type") || "").includes("json"))
    .catch(() => false));
  const bot = () => (botPromise ??= import("/bot.js"));

  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or unavailable */ } };
  const convs = () => read(CONV_KEY, {});
  const saveConv = (conv) => { const all = convs(); all[conv.id] = conv; write(CONV_KEY, all); };
  const memories = () => read(MEM_KEY, []);
  const uuid = () => crypto.randomUUID?.() ?? `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
  const now = () => new Date().toISOString();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const summary = (c) => ({ id: c.id, title: c.title, createdAt: c.createdAt, updatedAt: c.updatedAt });
  const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });
  const messageText = (m) => (m.role === "user" ? m.content : m.content.filter((b) => b.type === "text").map((b) => b.text).join(""));

  function addMemory(list, text, source = "chat") {
    const clean = text.replace(/\s+/g, " ").trim().slice(0, 300);
    if (!clean) return [list, null];
    const existing = list.find((m) => m.text.toLowerCase() === clean.toLowerCase());
    if (existing) return [list, existing];
    if (/^your name is /i.test(clean)) list = list.filter((m) => !/^your name is /i.test(m.text));
    const memory = { id: uuid(), text: clean, source, createdAt: now() };
    return [[memory, ...list].slice(0, 100), memory];
  }

  async function stats() {
    const { RULE_COUNT } = await bot();
    const all = Object.values(convs());
    let messages = 0, replies = 0, totalMs = 0, timed = 0, thumbsUp = 0, thumbsDown = 0;
    for (const c of all) for (const m of c.messages) {
      messages++;
      if (m.role !== "assistant") continue;
      replies++;
      if (Number.isFinite(m.elapsedMs)) { totalMs += m.elapsedMs; timed++; }
      if (m.rating === "up") thumbsUp++;
      if (m.rating === "down") thumbsDown++;
    }
    const mem = memories();
    return { conversations: all.length, messages, replies, avgReplyMs: timed ? Math.round(totalMs / timed) : null, thumbsUp, thumbsDown, rules: RULE_COUNT, memories: mem.length, storageBytes: JSON.stringify(all).length + JSON.stringify(mem).length };
  }

  function search(query) {
    const q = query.toLowerCase();
    const results = [];
    for (const conv of Object.values(convs()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))) {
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

  function streamReply(conv, body, signal) {
    if (generating.has(conv.id)) return json(409, { error: "A reply is already being generated in this conversation." });
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const truncateAt = body.truncateAt;
    if (truncateAt !== undefined && (!Number.isInteger(truncateAt) || truncateAt < 0 || truncateAt > conv.messages.length)) return json(400, { error: "Invalid truncateAt." });
    const kept = truncateAt === undefined ? conv.messages : conv.messages.slice(0, truncateAt);
    if (!text && kept.at(-1)?.role !== "user") return json(400, { error: "Message text is required." });

    const encoder = new TextEncoder();
    let controller;
    const aborted = () => signal?.aborted;
    const send = (event, data) => { if (!aborted()) { try { controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)); } catch { /* closed */ } } };

    const run = async () => {
      const { respond, makeTitle, chunkReply, reason, memoryIntent } = await bot();
      generating.add(conv.id);
      conv.messages = kept;
      if (text) conv.messages.push({ id: uuid(), role: "user", content: text, createdAt: now() });
      conv.updatedAt = now();
      const firstUser = conv.messages.find((m) => m.role === "user");
      if (!conv.titleGenerated && firstUser) conv.title = makeTitle(firstUser.content);
      saveConv(conv);
      send("start", { conversation: { ...summary(conv), messages: conv.messages } });
      send("title", { title: conv.title });

      const replyStartedAt = Date.now();
      const style = STYLES.has(body.style) ? body.style : "slop";
      const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
      const personal = {
        style,
        webSearch: body.webSearch === true,
        userName: str(body.userName, 40),
        memoryEnabled: body.memory !== false,
        persona: ["pirate", "corporate", "shakespeare", "genz", "butler"].includes(body.persona) ? body.persona : null,
        emoji: [0, 1, 2, 3].includes(body.emoji) ? body.emoji : 2,
        askBack: body.askBack === true,
        signoff: str(body.signoff, 60),
        instructions: str(body.instructions, 500),
        about: str(body.about, 500),
      };
      let mem = memories();
      let memoryResult = null;
      const intent = text ? memoryIntent(text) : null;
      if (intent) {
        if (!personal.memoryEnabled) memoryResult = intent.passive ? null : { disabled: true };
        else if (intent.add) {
          let added;
          [mem, added] = addMemory(mem, intent.add);
          memoryResult = added ? { added: added.text, passive: intent.passive === true } : null;
        } else if (intent.forget) {
          const needle = intent.forget.toLowerCase();
          const gone = mem.filter((m) => m.text.toLowerCase().includes(needle));
          mem = mem.filter((m) => !gone.includes(m));
          memoryResult = gone.length ? { forgot: gone.map((m) => m.text) } : { forgot: null, missing: true };
        }
        if (memoryResult && !memoryResult.disabled) { write(MEM_KEY, mem); send("memory", { memories: mem, result: memoryResult }); }
      }
      let reply;
      try { reply = await respond(conv.messages, { ...personal, memoryResult, memories: mem.map((m) => m.text) }); }
      catch { reply = "Sorry, something went wrong while I was thinking of a reply."; }

      const level = Object.hasOwn(REASONING_DELAY, body.reasoning) ? body.reasoning : "off";
      let thinking = "";
      let thinkingMs = 0;
      if (level !== "off") {
        const t0 = Date.now();
        for (const line of reason(conv.messages, level, { ...personal, memories: personal.memoryEnabled ? mem.map((m) => m.text) : [] })) {
          for (const chunk of chunkReply(`${thinking ? "\n" : ""}${line}`)) {
            if (aborted()) break;
            thinking += chunk;
            send("thinking", { text: chunk });
            await sleep(REASONING_DELAY[level] / 12 + Math.random() * 15);
          }
          if (aborted()) break;
          await sleep(REASONING_DELAY[level] + Math.random() * 200);
        }
        thinkingMs = Date.now() - t0;
      }
      let partial = "";
      if (!aborted()) await sleep(250 + Math.random() * 350);
      for (const chunk of chunkReply(reply)) {
        if (aborted()) break;
        partial += chunk;
        send("text", { text: chunk });
        await sleep(15 + Math.random() * 35);
      }
      const stopped = aborted();
      const finalText = stopped ? partial : reply;
      let assistant = null;
      if (finalText.trim() && convs()[conv.id]) {
        assistant = {
          id: uuid(), role: "assistant",
          content: [...(thinking ? [{ type: "thinking", thinking }] : []), { type: "text", text: finalText }],
          stopReason: stopped ? "stopped" : "end_turn", style, reasoning: level,
          ...(thinking ? { thinkingMs } : {}),
          elapsedMs: Date.now() - replyStartedAt, createdAt: now(),
        };
        conv.messages.push(assistant);
        conv.updatedAt = now();
        saveConv(conv);
      }
      generating.delete(conv.id);
      if (assistant && !stopped) send("done", { message: assistant, elapsedMs: assistant.elapsedMs });
      try { controller.close(); } catch { /* already closed */ }
    };

    const stream = new ReadableStream({
      start(c) { controller = c; run().catch(() => { generating.delete(conv.id); try { c.close(); } catch { /* closed */ } }); },
    });
    signal?.addEventListener("abort", () => { try { controller.error(new DOMException("Aborted", "AbortError")); } catch { /* closed */ } });
    return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
  }

  async function handle(url, init) {
    const method = (init.method || "GET").toUpperCase();
    const body = () => { try { return JSON.parse(init.body || "{}") || {}; } catch { return {}; } };
    const parts = url.pathname.split("/").filter(Boolean);

    if (parts[1] === "health") return json(200, { ok: true, uptimeSeconds: Math.round((Date.now() - startedAt) / 1000), generating: generating.size, local: true });
    if (parts[1] === "stats") return json(200, await stats());
    if (parts[1] === "search") { const q = (url.searchParams.get("q") || "").trim().slice(0, 200); return json(200, q ? search(q) : []); }

    if (parts[1] === "memory") {
      let mem = memories();
      if (parts.length === 2 && method === "GET") return json(200, mem);
      if (parts.length === 2 && method === "POST") {
        const { text } = body();
        if (typeof text !== "string" || !text.trim()) return json(400, { error: "Memory text is required." });
        let added;
        [mem, added] = addMemory(mem, text, "settings");
        write(MEM_KEY, mem);
        return json(201, added);
      }
      if (parts.length === 2 && method === "DELETE") { write(MEM_KEY, []); return json(200, { ok: true, deleted: mem.length }); }
      if (parts.length === 3 && method === "DELETE") {
        const next = mem.filter((m) => m.id !== parts[2]);
        if (next.length === mem.length) return json(404, { error: "Memory not found." });
        write(MEM_KEY, next);
        return json(200, { ok: true });
      }
      return json(405, { error: "Method not allowed." });
    }

    if (parts[1] === "conversations" && parts.length === 2) {
      const all = convs();
      if (method === "GET") return json(200, Object.values(all).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(summary));
      if (method === "POST") {
        const t = now();
        const conv = { id: uuid(), title: "新しいチャット", titleGenerated: false, createdAt: t, updatedAt: t, messages: [] };
        saveConv(conv);
        return json(201, conv);
      }
      if (method === "DELETE") {
        if (generating.size) return json(409, { error: "Stop all replies before deleting everything." });
        write(CONV_KEY, {});
        return json(200, { ok: true, deleted: Object.keys(all).length });
      }
      return json(405, { error: "Method not allowed." });
    }

    if (parts[1] === "conversations" && parts[2]) {
      const conv = convs()[parts[2]];
      if (!conv) return json(404, { error: "Conversation not found." });
      if (parts.length === 3) {
        if (method === "GET") return json(200, { ...conv, generating: generating.has(conv.id) });
        if (method === "PATCH") {
          const title = typeof body().title === "string" ? body().title.trim().slice(0, 120) : "";
          if (!title) return json(400, { error: "Title is required." });
          conv.title = title;
          conv.titleGenerated = true;
          saveConv(conv);
          return json(200, summary(conv));
        }
        if (method === "DELETE") {
          if (generating.has(conv.id)) return json(409, { error: "Stop the reply before deleting this conversation." });
          const all = convs();
          delete all[conv.id];
          write(CONV_KEY, all);
          return json(200, { ok: true });
        }
        return json(405, { error: "Method not allowed." });
      }
      if (parts.length === 4 && parts[3] === "messages" && method === "POST") return streamReply(conv, body(), init.signal);
      if (parts.length === 5 && parts[3] === "messages" && method === "PATCH") {
        const message = conv.messages.find((m) => m.id === parts[4]);
        if (!message || message.role !== "assistant") return json(404, { error: "Message not found." });
        const { rating } = body();
        if (![null, "up", "down"].includes(rating)) return json(400, { error: "Rating must be up, down or null." });
        if (rating) message.rating = rating;
        else delete message.rating;
        saveConv(conv);
        return json(200, { id: message.id, rating: message.rating ?? null });
      }
    }
    return json(404, { error: "Not found." });
  }

  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === "string" ? input : input.url, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/") || await isRemote()) return realFetch(input, init);
    return handle(url, init);
  };
})();
