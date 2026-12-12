"use strict";

const $ = (sel) => document.querySelector(sel);
const app = $("#app");
const thread = $("#thread");
const messagesEl = $("#messages");
const input = $("#input");
const sendBtn = $("#send");
const listEl = $("#conversation-list");
const menuEl = $("#conv-menu");
const toastEl = $("#toast");
const scrollDownBtn = $("#scroll-down");

const ICONS = {
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  retry: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
};

const SUGGESTIONS = [
  ["🧠", "量子コンピュータをやさしく説明して"],
  ["🐍", "ファイル名を一括変更するPythonスクリプトを書いて"],
  ["🗺️", "京都3日間の旅行プランを立てて"],
  ["✉️", "丁寧なフォローアップメールを書くのを手伝って"],
];

const state = {
  conversations: [],
  current: null,
  streams: new Map(),
  editingIndex: null,
};

window.chatHooks = {
  extras() { return {}; },
  transform(text) { return text; },
  hasPending() { return false; },
};

function emit(name, detail) {
  document.dispatchEvent(new CustomEvent(name, { detail }));
}

function canSend() {
  return Boolean(input.value.trim()) || chatHooks.hasPending();
}

function composedText() {
  return chatHooks.transform(input.value.trim());
}

const ATTACHMENT_RE = /\n*📎 \*\*(.+?)\*\*\n~~~~\n([\s\S]*?)\n~~~~/g;
const THUMB_RE = / · thumb (data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,40000})$/m;

function splitAttachments(content) {
  const files = [...content.matchAll(ATTACHMENT_RE)].map((m) => ({
    name: m[1],
    kind: m[2].startsWith("[image] ") ? "image" : m[2].startsWith("[file] ") ? "file" : "text",
    thumb: m[2].match(THUMB_RE)?.[1] ?? null,
  }));
  return { text: content.replace(ATTACHMENT_RE, "").trim(), names: files.map((f) => f.name), files };
}

/* ---------- Utilities ---------- */

function storageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function storageSet(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
}

let toastTimer;
function toast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3500);
}

async function api(path, options = {}) {
  const hasBody = options.method && options.method !== "GET";
  const res = await fetch(path, {
    ...options,
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(options.body ?? {}) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

function flashCopied(button, label) {
  const original = button.innerHTML;
  button.innerHTML = ICONS.check + (label ? "<span>Copied</span>" : "");
  setTimeout(() => { button.innerHTML = original; }, 1500);
}

function textOf(message) {
  if (message.role === "user") return message.content;
  return message.content.filter((b) => b.type === "text").map((b) => b.text).join("");
}

function thinkingOf(message) {
  return message.content.filter((b) => b.type === "thinking").map((b) => b.thinking || "").join("\n\n").trim();
}

function hasThinking(message) {
  return message.content.some((b) => b.type === "thinking" || b.type === "redacted_thinking");
}

function thoughtLabel(ms) {
  const seconds = Math.round((ms || 0) / 1000);
  if (seconds < 2) return "Thought for a few seconds";
  if (seconds < 60) return `Thought for ${seconds}s`;
  return `Thought for ${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

/* ---------- Markdown ---------- */

marked.setOptions({ gfm: true, breaks: false });

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.hasAttribute("href")) {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});

function renderMarkdown(el, text) {
  el.innerHTML = DOMPurify.sanitize(marked.parse(text), { ADD_ATTR: ["target"] });
  for (const code of el.querySelectorAll("pre > code")) {
    const pre = code.parentElement;
    const lang = ([...code.classList].find((c) => c.startsWith("language-")) || "").slice(9);
    if (lang && hljs.getLanguage(lang)) {
      code.innerHTML = hljs.highlight(code.textContent, { language: lang, ignoreIllegals: true }).value;
    }
    code.classList.add("hljs");
    const block = document.createElement("div");
    block.className = "code-block";
    const header = document.createElement("div");
    header.className = "code-header";
    const langLabel = document.createElement("span");
    langLabel.textContent = lang || "text";
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy-code";
    copy.innerHTML = ICONS.copy + "<span>Copy</span>";
    header.append(langLabel, copy);
    pre.replaceWith(block);
    block.append(header, pre);
  }
  for (const table of el.querySelectorAll("table")) {
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    table.replaceWith(wrap);
    wrap.append(table);
  }
}

/* ---------- Scrolling ---------- */

function nearBottom() {
  return thread.scrollHeight - thread.scrollTop - thread.clientHeight < 80;
}
function scrollToBottom(smooth = false) {
  thread.scrollTo({ top: thread.scrollHeight, behavior: smooth ? "smooth" : "auto" });
}
function updateScrollButton() {
  scrollDownBtn.hidden = nearBottom() || !state.current?.messages.length;
}
thread.addEventListener("scroll", updateScrollButton, { passive: true });
scrollDownBtn.addEventListener("click", () => scrollToBottom(true));

/* ---------- Sidebar ---------- */

function groupLabel(iso) {
  const date = new Date(iso);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const day = 86400000;
  const diff = startOfToday - date;
  if (date >= startOfToday) return "Today";
  if (diff < day) return "Yesterday";
  if (diff < 7 * day) return "Previous 7 days";
  if (diff < 30 * day) return "Previous 30 days";
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function renderSidebar() {
  listEl.replaceChildren();
  let lastLabel = null;
  for (const conv of state.conversations) {
    const label = groupLabel(conv.updatedAt);
    if (label !== lastLabel) {
      const heading = document.createElement("div");
      heading.className = "conv-group-label";
      heading.textContent = label;
      listEl.append(heading);
      lastLabel = label;
    }
    const item = $("#tpl-conv-item").content.firstElementChild.cloneNode(true);
    item.dataset.id = conv.id;
    item.querySelector(".conv-title").textContent = conv.title;
    item.title = conv.title;
    if (state.current?.id === conv.id) item.classList.add("active");
    listEl.append(item);
  }
}

function touchConversation(summary) {
  const existing = state.conversations.find((c) => c.id === summary.id);
  if (existing) Object.assign(existing, summary);
  else if (summary.title) state.conversations.push({ ...summary });
  state.conversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  renderSidebar();
}

listEl.addEventListener("click", (e) => {
  const item = e.target.closest(".conv-item");
  if (!item || item.querySelector(".conv-rename")) return;
  if (e.target.closest(".conv-menu")) {
    e.stopPropagation();
    openMenu(item, e.target.closest(".conv-menu"));
    return;
  }
  navigate(item.dataset.id);
  closeMobileSidebar();
});
listEl.addEventListener("keydown", (e) => {
  const item = e.target.closest(".conv-item");
  if (item && e.target === item && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    navigate(item.dataset.id);
    closeMobileSidebar();
  }
});

let menuTarget = null;
function openMenu(item, button) {
  closeMenu();
  menuTarget = item;
  item.classList.add("menu-open");
  menuEl.hidden = false;
  const rect = button.getBoundingClientRect();
  const width = menuEl.offsetWidth;
  menuEl.style.left = `${Math.min(rect.left, window.innerWidth - width - 8)}px`;
  menuEl.style.top = `${Math.min(rect.bottom + 4, window.innerHeight - menuEl.offsetHeight - 8)}px`;
}
function closeMenu() {
  menuEl.hidden = true;
  menuTarget?.classList.remove("menu-open");
  menuTarget = null;
}
document.addEventListener("click", (e) => { if (!menuEl.contains(e.target)) closeMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

menuEl.addEventListener("click", async (e) => {
  const action = e.target.closest("button")?.dataset.action;
  const item = menuTarget;
  closeMenu();
  if (!item || !action) return;
  const id = item.dataset.id;
  if (action === "rename") startRename(item, id);
  if (action === "delete") {
    const conv = state.conversations.find((c) => c.id === id);
    if (!confirm(`Delete “${conv?.title ?? "this chat"}”?`)) return;
    try {
      state.streams.get(id)?.controller.abort();
      if (state.streams.has(id)) await waitUntilIdle(id);
      await api(`/api/conversations/${id}`, { method: "DELETE" });
      state.conversations = state.conversations.filter((c) => c.id !== id);
      if (state.current?.id === id) navigate(null);
      else renderSidebar();
    } catch (err) {
      toast(err.message);
    }
  }
});

function startRename(item, id) {
  const titleEl = item.querySelector(".conv-title");
  const field = document.createElement("input");
  field.className = "conv-rename";
  field.value = titleEl.textContent;
  field.maxLength = 120;
  titleEl.replaceWith(field);
  field.focus();
  field.select();
  let finished = false;
  const finish = async (save) => {
    if (finished) return;
    finished = true;
    const title = field.value.trim();
    const conv = state.conversations.find((c) => c.id === id);
    if (save && title && conv && title !== conv.title) {
      try {
        const summary = await api(`/api/conversations/${id}`, { method: "PATCH", body: { title } });
        conv.title = summary.title;
        if (state.current?.id === id) { state.current.title = summary.title; updateTitle(); }
      } catch (err) {
        toast(err.message);
      }
    }
    renderSidebar();
  };
  field.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); finish(true); }
    if (e.key === "Escape") { e.preventDefault(); finish(false); }
  });
  field.addEventListener("blur", () => finish(true));
  field.addEventListener("click", (e) => e.stopPropagation());
}

const isNarrow = () => window.matchMedia("(max-width: 768px)").matches;
function closeMobileSidebar() { app.classList.remove("sidebar-open"); }

$("#open-sidebar").addEventListener("click", () => {
  if (isNarrow()) app.classList.add("sidebar-open");
  else { app.classList.remove("sidebar-closed"); storageSet("sidebarClosed", "0"); }
});
$("#close-sidebar").addEventListener("click", () => {
  if (isNarrow()) closeMobileSidebar();
  else { app.classList.add("sidebar-closed"); storageSet("sidebarClosed", "1"); }
});
$("#scrim").addEventListener("click", closeMobileSidebar);
if (storageGet("sidebarClosed") === "1") app.classList.add("sidebar-closed");

/* ---------- Thread rendering ---------- */

function updateTitle() {
  const title = state.current?.messages.length ? state.current.title : null;
  $("#topbar-title").textContent = title || "チャット";
  document.title = title ? `${title} · Glaze` : "Glaze";
}

function updateChrome() {
  const hasMessages = Boolean(state.current?.messages.length) || state.streams.has(state.current?.id);
  app.classList.toggle("has-messages", hasMessages);
  app.classList.toggle("busy", Boolean(state.current && state.streams.has(state.current.id)));
  updateSendButton();
  updateTitle();
  updateScrollButton();
}

function updateSendButton() {
  const busy = app.classList.contains("busy");
  sendBtn.disabled = !busy && !canSend();
  sendBtn.setAttribute("aria-label", busy ? "Stop generating" : "Send message");
  sendBtn.title = busy ? "Stop generating" : "Send message";
}

function actionButton(icon, label, action) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "icon-btn";
  btn.innerHTML = icon;
  btn.title = label;
  btn.setAttribute("aria-label", label);
  btn.dataset.action = action;
  return btn;
}

function buildThinking(text, label, live) {
  const wrap = document.createElement("div");
  wrap.className = "thinking" + (live ? " live" : "");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "thinking-toggle";
  toggle.setAttribute("aria-expanded", "false");
  const labelEl = document.createElement("span");
  labelEl.className = "thinking-label";
  labelEl.textContent = label;
  toggle.append(labelEl);
  toggle.insertAdjacentHTML("beforeend", ICONS.chevron);
  const body = document.createElement("div");
  body.className = "thinking-body";
  body.textContent = text;
  toggle.querySelector("svg").style.visibility = text || live ? "visible" : "hidden";
  wrap.append(toggle, body);
  return wrap;
}

function buildUserMessage(message, index) {
  const el = document.createElement("div");
  el.className = "msg msg-user";
  el.dataset.index = index;
  if (state.editingIndex === index) {
    const box = document.createElement("div");
    box.className = "edit-box";
    const ta = document.createElement("textarea");
    ta.value = message.content;
    const buttons = document.createElement("div");
    buttons.className = "edit-buttons";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "btn";
    cancel.textContent = "Cancel";
    cancel.dataset.action = "edit-cancel";
    const save = document.createElement("button");
    save.type = "button";
    save.className = "btn primary";
    save.textContent = "Send";
    save.dataset.action = "edit-send";
    buttons.append(cancel, save);
    box.append(ta, buttons);
    el.append(box);
    const resize = () => { ta.style.height = "auto"; ta.style.height = `${ta.scrollHeight}px`; save.disabled = !ta.value.trim(); };
    ta.addEventListener("input", resize);
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); save.click(); }
      if (e.key === "Escape") { e.preventDefault(); cancel.click(); }
    });
    requestAnimationFrame(() => { resize(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
    return el;
  }
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  const parts = splitAttachments(message.content);
  if (parts.names.length) {
    const files = document.createElement("div");
    files.className = "bubble-files";
    for (const file of parts.files) {
      const chip = document.createElement("span");
      chip.className = `file-chip file-${file.kind}`;
      if (file.thumb) {
        const img = document.createElement("img");
        img.src = file.thumb;
        img.alt = "";
        chip.append(img);
      }
      chip.append(`${file.kind === "image" ? "🖼️" : file.kind === "file" ? "📦" : "📎"} ${file.name}`);
      files.append(chip);
    }
    bubble.append(files);
    if (parts.text) bubble.append(document.createTextNode(parts.text));
  } else {
    bubble.textContent = message.content;
  }
  const actions = document.createElement("div");
  actions.className = "msg-actions";
  actions.append(actionButton(ICONS.copy, "Copy", "copy"), actionButton(ICONS.edit, "Edit message", "edit"));
  el.append(bubble, actions);
  return el;
}

function buildAssistantMessage(message, index) {
  const el = document.createElement("div");
  el.className = "msg msg-assistant";
  el.dataset.index = index;
  if (hasThinking(message)) el.append(buildThinking(thinkingOf(message), thoughtLabel(message.thinkingMs), false));
  const text = textOf(message);
  if (text.trim()) {
    const md = document.createElement("div");
    md.className = "md";
    renderMarkdown(md, text);
    el.append(md);
  }
  const notices = {
    max_tokens: "This response was cut off because it reached the maximum length.",
  };
  if (notices[message.stopReason]) {
    const notice = document.createElement("div");
    notice.className = "notice";
    notice.textContent = notices[message.stopReason];
    el.append(notice);
  }
  const actions = document.createElement("div");
  actions.className = "msg-actions";
  if (text.trim()) actions.append(actionButton(ICONS.copy, "Copy", "copy"));
  actions.append(actionButton(ICONS.retry, "Regenerate", "regenerate"));
  el.append(actions);
  return el;
}

function buildErrorNotice(message) {
  const el = document.createElement("div");
  el.className = "msg msg-assistant msg-error";
  const notice = document.createElement("div");
  notice.className = "notice error";
  notice.textContent = message;
  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "btn";
  retry.textContent = "Retry";
  retry.dataset.action = "retry";
  notice.append(retry);
  el.append(notice);
  return el;
}

function renderThread() {
  messagesEl.replaceChildren();
  const conv = state.current;
  if (conv) {
    conv.messages.forEach((m, i) => {
      messagesEl.append(m.role === "user" ? buildUserMessage(m, i) : buildAssistantMessage(m, i));
    });
    const stream = state.streams.get(conv.id);
    if (stream) messagesEl.append(stream.el);
    else if (conv.error) messagesEl.append(buildErrorNotice(conv.error));
    const last = messagesEl.querySelector(".msg-assistant:last-of-type");
    if (last && last === messagesEl.lastElementChild) last.classList.add("last");
  }
  updateChrome();
}

messagesEl.addEventListener("click", async (e) => {
  const copyCode = e.target.closest(".copy-code");
  if (copyCode) {
    await copyText(copyCode.closest(".code-block").querySelector("code").textContent);
    flashCopied(copyCode, true);
    return;
  }
  const toggle = e.target.closest(".thinking-toggle");
  if (toggle) {
    const wrap = toggle.parentElement;
    if (!wrap.querySelector(".thinking-body").textContent && !wrap.classList.contains("live")) return;
    wrap.classList.toggle("open");
    toggle.setAttribute("aria-expanded", wrap.classList.contains("open"));
    return;
  }
  const button = e.target.closest("[data-action]");
  if (!button || !state.current) return;
  const msgEl = button.closest(".msg");
  const index = msgEl?.dataset.index === undefined ? null : Number(msgEl.dataset.index);
  const message = index === null ? null : state.current.messages[index];
  const busy = state.streams.has(state.current.id);

  switch (button.dataset.action) {
    case "copy":
      await copyText(textOf(message));
      flashCopied(button, false);
      break;
    case "edit":
      if (busy) return toast("Wait for the current reply to finish.");
      state.editingIndex = index;
      renderThread();
      break;
    case "edit-cancel":
      state.editingIndex = null;
      renderThread();
      break;
    case "edit-send": {
      const text = msgEl.querySelector("textarea").value.trim();
      if (!text) return;
      state.editingIndex = null;
      sendMessage(text, index);
      break;
    }
    case "regenerate":
      if (busy) return toast("Wait for the current reply to finish.");
      sendMessage("", index);
      break;
    case "retry": {
      const retry = state.current.retry;
      if (retry) sendMessage(retry.text, retry.truncateAt);
      break;
    }
  }
});

/* ---------- Streaming ---------- */

function createLiveElement() {
  const el = document.createElement("div");
  el.className = "msg msg-assistant last";
  const md = document.createElement("div");
  md.className = "md";
  md.innerHTML = '<span class="cursor-dot"></span>';
  el.append(md);
  return el;
}

function scheduleRender(stream) {
  if (stream.renderQueued) return;
  stream.renderQueued = true;
  requestAnimationFrame(() => {
    stream.renderQueued = false;
    const follow = stream.el.isConnected && nearBottom();
    if (stream.thinkingEl) stream.thinkingEl.querySelector(".thinking-body").textContent = stream.thinking;
    if (stream.text) renderMarkdown(stream.mdEl, stream.text);
    if (follow) scrollToBottom();
    updateScrollButton();
  });
}

async function* readEvents(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary;
    while ((boundary = buffer.indexOf("\n\n")) !== -1) {
      const raw = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      let event = "message";
      const data = [];
      for (const line of raw.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
      }
      if (data.length) yield { event, data: JSON.parse(data.join("\n")) };
    }
  }
}

async function waitUntilIdle(id) {
  for (let i = 0; i < 40; i++) {
    const conv = await api(`/api/conversations/${id}`);
    if (!conv.generating) return conv;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("The server is still finishing the previous reply.");
}

async function sendMessage(text, truncateAt) {
  let conv = state.current;
  if (conv && state.streams.has(conv.id)) return;

  if (!conv) {
    try {
      conv = await api("/api/conversations", { method: "POST" });
    } catch (err) {
      toast(err.message);
      return;
    }
    conv.messages = [];
    state.current = conv;
    touchConversation({ id: conv.id, title: conv.title, createdAt: conv.createdAt, updatedAt: conv.updatedAt });
    history.replaceState(null, "", `#/c/${conv.id}`);
  }

  const convId = conv.id;
  const previousMessages = conv.messages;
  const kept = truncateAt === undefined ? conv.messages : conv.messages.slice(0, truncateAt);
  conv.messages = text ? [...kept, { id: "pending", role: "user", content: text }] : kept;
  conv.error = null;
  conv.retry = null;
  let started = false;

  const stream = {
    convId,
    controller: new AbortController(),
    el: createLiveElement(),
    text: "",
    thinking: "",
    thinkingEl: null,
    thinkingStarted: null,
    renderQueued: false,
  };
  stream.mdEl = stream.el.querySelector(".md");
  state.streams.set(convId, stream);
  if (text && truncateAt === undefined) { input.value = ""; autosize(); }
  renderThread();
  scrollToBottom();
  emit("chat:sent", { convId, text });

  const body = { ...chatHooks.extras(), text };
  if (truncateAt !== undefined) body.truncateAt = truncateAt;

  let finalMessage = null;
  let errorMessage = null;
  let aborted = false;

  try {
    const response = await fetch(`/api/conversations/${convId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: stream.controller.signal,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    for await (const { event, data } of readEvents(response)) {
      const target = state.current?.id === convId ? state.current : null;
      if (event === "start") {
        started = true;
        if (target) target.messages = data.conversation.messages;
        touchConversation({ id: convId, title: data.conversation.title, createdAt: data.conversation.createdAt, updatedAt: data.conversation.updatedAt });
        if (target) { target.title = data.conversation.title; renderThread(); }
      } else if (event === "thinking") {
        if (!stream.thinkingEl) {
          stream.thinkingStarted = Date.now();
          stream.thinkingEl = buildThinking("", "Thinking", true);
          stream.el.prepend(stream.thinkingEl);
        }
        stream.thinking += data.text;
        scheduleRender(stream);
      } else if (event === "text") {
        if (stream.thinkingEl?.classList.contains("live")) {
          stream.thinkingEl.classList.remove("live");
          stream.thinkingEl.querySelector(".thinking-label").textContent = thoughtLabel(Date.now() - stream.thinkingStarted);
        }
        stream.text += data.text;
        scheduleRender(stream);
      } else if (event === "title") {
        touchConversation({ id: convId, title: data.title });
        if (target) { target.title = data.title; updateTitle(); }
        emit("chat:title", { convId, title: data.title });
      } else if (event === "done") {
        finalMessage = data.message;
      } else if (event === "memory") {
        emit("chat:memory", data);
      } else if (event === "error") {
        errorMessage = data.message;
      }
    }
    if (!finalMessage && !errorMessage) errorMessage = "The connection closed before the reply finished.";
  } catch (err) {
    if (err.name === "AbortError") aborted = true;
    else errorMessage = err.message === "Failed to fetch" ? "Couldn't reach the chat server. Is it still running?" : err.message;
  }

  state.streams.delete(convId);
  const target = state.current?.id === convId ? state.current : null;
  if (finalMessage) emit("chat:reply", { convId, message: finalMessage, title: state.conversations.find((c) => c.id === convId)?.title ?? "Chat" });
  if (errorMessage) emit("chat:error", { convId, message: errorMessage });

  if (aborted) {
    try {
      const fresh = await waitUntilIdle(convId);
      if (state.current?.id === convId) state.current = fresh;
      touchConversation({ id: convId, title: fresh.title, updatedAt: fresh.updatedAt });
    } catch (err) {
      toast(err.message);
    }
  } else if (target) {
    if (finalMessage) target.messages.push(finalMessage);
    if (errorMessage) {
      target.error = errorMessage;
      if (started) {
        target.retry = { text: "", truncateAt: target.messages.length };
      } else {
        target.messages = previousMessages;
        target.retry = { text, truncateAt };
      }
    }
  } else if (errorMessage) {
    toast(errorMessage);
  }

  touchConversation({ id: convId, updatedAt: new Date().toISOString() });
  if (state.current?.id === convId) {
    const follow = nearBottom();
    renderThread();
    if (follow) scrollToBottom();
  }
}

/* ---------- Composer ---------- */

function autosize() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, window.innerHeight * 0.4)}px`;
  updateSendButton();
}

input.addEventListener("input", autosize);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault();
    if (!app.classList.contains("busy") && canSend()) sendMessage(composedText());
  }
});

$("#composer").addEventListener("submit", (e) => {
  e.preventDefault();
  const stream = state.current && state.streams.get(state.current.id);
  if (stream) stream.controller.abort();
  else if (canSend()) sendMessage(composedText());
});

const suggestionsEl = $("#suggestions");
for (const [emoji, text] of SUGGESTIONS) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "suggestion";
  chip.textContent = `${emoji} ${text}`;
  chip.addEventListener("click", () => sendMessage(text));
  suggestionsEl.append(chip);
}


/* ---------- Navigation ---------- */

function newChat() {
  closeMobileSidebar();
  if (location.hash) history.pushState(null, "", location.pathname);
  showConversation(null);
}
$("#new-chat").addEventListener("click", newChat);
$("#new-chat-top").addEventListener("click", newChat);
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "o") {
    e.preventDefault();
    newChat();
  }
});

function navigate(id) {
  const hash = id ? `#/c/${id}` : "";
  if (location.hash !== hash) history.pushState(null, "", hash || location.pathname);
  showConversation(id);
}

let navToken = 0;
async function showConversation(id) {
  const token = ++navToken;
  state.editingIndex = null;
  if (!id) {
    state.current = null;
    renderSidebar();
    renderThread();
    input.focus();
    return;
  }
  if (state.current?.id !== id) {
    try {
      const conv = await api(`/api/conversations/${id}`);
      if (token !== navToken) return;
      state.current = conv;
    } catch (err) {
      if (token !== navToken) return;
      toast(err.message);
      history.replaceState(null, "", location.pathname);
      state.current = null;
    }
  }
  renderSidebar();
  renderThread();
  scrollToBottom();
  if (!isNarrow()) input.focus();
}

window.addEventListener("popstate", () => {
  if (location.hash.startsWith("#/p/")) return;
  const match = location.hash.match(/^#\/c\/([\w-]+)$/);
  showConversation(match ? match[1] : null);
});

async function init() {
  try {
    state.conversations = await api("/api/conversations");
  } catch (err) {
    toast(err.message);
  }
  const match = location.hash.match(/^#\/c\/([\w-]+)$/);
  await showConversation(match ? match[1] : null);
  autosize();
}

init();
