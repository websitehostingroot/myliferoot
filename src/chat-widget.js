import { site } from "../site.config.js";

const STORE = "lr-chat";
const GREETING = "Hi, I'm Sprocket, Life Root's assistant. Ask me about websites, pricing, plans, or how to get started.";
const AVATAR = new URL("../assets/images/sprocket.png", import.meta.url).href + "?v=3";
const CHIPS = [
  "What does a website cost?",
  "What is in a monthly plan?",
  "How do I place an order?",
];

function getPageContext() {
  const headings = [...document.querySelectorAll("h1, h2")].filter((el) => !el.closest(".lr-chat-panel"));
  let section = "";
  let nearest = Infinity;
  headings.forEach((el) => {
    const distance = Math.abs(el.getBoundingClientRect().top);
    if (distance < nearest) {
      nearest = distance;
      section = el.textContent.replace(/\s+/g, " ").trim().slice(0, 80);
    }
  });
  return {
    path: window.location.pathname,
    title: document.title,
    site: document.body?.dataset.site || "",
    hash: window.location.hash || "",
    section,
  };
}

const endpoint = String(site.chatEndpoint || "").trim();
if (endpoint) mountChat(endpoint);

function mountChat(url) {
  const fonts = document.createElement("link");
  fonts.rel = "stylesheet";
  fonts.href = "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600&family=Sora:wght@600&display=swap";
  document.head.append(fonts);
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = new URL("./chat-widget.css", import.meta.url).href + "?v=5";
  document.head.append(css);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "lr-chat-btn";
  button.innerHTML = `<img src="${AVATAR}" alt="" width="256" height="256">`;
  button.setAttribute("aria-label", "Ask Sprocket");
  button.setAttribute("aria-expanded", "false");

  const panel = document.createElement("section");
  panel.className = "lr-chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Ask Sprocket");
  panel.innerHTML = `
    <div class="lr-chat-head">
      <div class="lr-chat-who">
        <span class="lr-chat-face"><img src="${AVATAR}" alt="" width="256" height="256"></span>
        <div>
          <h2>Ask Sprocket</h2>
          <p>Life Root Assistant</p>
        </div>
      </div>
      <button type="button" class="lr-chat-close" aria-label="Close">×</button>
    </div>
    <div class="lr-chat-log"></div>
    <form class="lr-chat-form">
      <input name="message" type="text" maxlength="1000" placeholder="Type a question" aria-label="Your question" autocomplete="off">
      <button type="submit">Send</button>
    </form>`;

  const bubble = document.createElement("div");
  bubble.className = "lr-chat-bubble";
  bubble.innerHTML = `<p>Hi! I'm here to answer any questions you may have.</p><button type="button" class="lr-chat-bubble-close" aria-label="Dismiss">×</button>`;
  const bubbleKey = "lr-sprocket-bubble";
  const bubbleDismissed = () => {
    try { return sessionStorage.getItem(bubbleKey) === "1"; } catch { return false; }
  };
  const syncBubble = (open) => {
    bubble.hidden = Boolean(open) || bubbleDismissed();
  };

  document.body.append(button, panel, bubble);
  syncBubble(false);
  const log = panel.querySelector(".lr-chat-log");
  const form = panel.querySelector("form");
  const input = form.querySelector("input");
  let messages = load();
  let busy = false;

  function load() {
    try {
      const data = JSON.parse(sessionStorage.getItem(STORE) || "[]");
      return Array.isArray(data) ? data.filter((item) => item && (item.role === "user" || item.role === "assistant") && item.content) : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-12))); } catch (e) {}
  }

  function paint() {
    log.replaceChildren();
    if (!messages.length) {
      const hello = document.createElement("p");
      hello.className = "lr-chat-msg assistant";
      hello.textContent = GREETING;
      const chips = document.createElement("div");
      chips.className = "lr-chat-chips";
      CHIPS.forEach((text) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.textContent = text;
        chip.addEventListener("click", () => ask(text));
        chips.append(chip);
      });
      log.append(hello, chips);
      return;
    }
    messages.forEach((item) => {
      const row = document.createElement("p");
      row.className = `lr-chat-msg ${item.role === "user" ? "user" : "assistant"}`;
      if (item.role === "assistant") row.append(linkify(item.content));
      else row.textContent = item.content;
      log.append(row);
    });
    log.scrollTop = log.scrollHeight;
  }

  function linkify(text) {
    const frag = document.createDocumentFragment();
    const pattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)|(https?:\/\/[^\s<]+)/g;
    let last = 0;
    let match = pattern.exec(text);
    while (match) {
      frag.append(text.slice(last, match.index));
      const anchor = document.createElement("a");
      const href = match[2] || match[3];
      anchor.href = href;
      anchor.textContent = match[1] || href;
      if (/^https?:/.test(href)) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }
      frag.append(anchor);
      last = match.index + match[0].length;
      match = pattern.exec(text);
    }
    frag.append(text.slice(last));
    return frag;
  }

  function setOpen(open) {
    panel.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.hidden = open;
    syncBubble(open);
    if (open) input.focus();
  }

  async function ask(text) {
    const content = String(text || "").trim().slice(0, 1000);
    if (!content || busy) return;
    busy = true;
    messages.push({ role: "user", content });
    save();
    paint();
    const typing = document.createElement("p");
    typing.className = "lr-chat-typing";
    typing.textContent = "Typing…";
    log.append(typing);
    log.scrollTop = log.scrollHeight;
    input.value = "";
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ messages: messages.slice(-12), page: getPageContext() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.reply) throw new Error(data.error || "unavailable");
      messages.push({ role: "assistant", content: String(data.reply).slice(0, 4000) });
    } catch {
      messages.push({
        role: "assistant",
        content: "I couldn't reach the assistant just now. Use the [Ask a Question form](https://myliferoot.com/#question), call (631) 880-5003, or email websitehostingroot@gmail.com.",
      });
    }
    busy = false;
    save();
    paint();
  }

  bubble.querySelector(".lr-chat-bubble-close").addEventListener("click", (event) => {
    event.stopPropagation();
    try { sessionStorage.setItem(bubbleKey, "1"); } catch (e) {}
    syncBubble(false);
  });
  button.addEventListener("click", () => setOpen(true));
  panel.querySelector(".lr-chat-close").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ask(input.value);
  });
  paint();
}
