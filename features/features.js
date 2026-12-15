const KEY = "lr-features";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tiles = [...document.querySelectorAll(".tile")];
const tabs = [...document.querySelectorAll(".cat-tab")];
const search = document.getElementById("feature-search");
const empty = document.getElementById("feature-empty");
let cat = "all";

document.querySelectorAll(".section-menu").forEach((menu) => {
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.open = false;
  });
});

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((item) => item && item.id && item.name);
  } catch (e) {
    return [];
  }
}

function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  renderBar(list);
  markPicks(list);
}

function markPicks(list) {
  const ids = new Set(list.map((item) => item.id));
  tiles.forEach((tile) => {
    const on = ids.has(tile.dataset.id);
    const btn = tile.querySelector(".pick");
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.textContent = on ? "Selected" : "Select";
    btn.classList.toggle("secondary", !on);
  });
}

function renderBar(list) {
  const count = document.getElementById("sel-count");
  const n = list.length;
  count.textContent = n === 1 ? "1 Feature Selected" : `${n} Features Selected`;
  const chips = document.getElementById("sel-chips");
  chips.replaceChildren(...list.map((item) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = item.name;
    btn.setAttribute("aria-label", `Remove ${item.name}`);
    btn.addEventListener("click", () => write(read().filter((entry) => entry.id !== item.id)));
    li.append(btn);
    return li;
  }));
}

function toggle(tile) {
  const id = tile.dataset.id;
  const name = tile.querySelector("h3").textContent.trim();
  const list = read();
  const has = list.some((item) => item.id === id);
  write(has ? list.filter((item) => item.id !== id) : list.concat({ id, name }));
}

function stopExtra(tile) {
  if (tile._scramble) clearInterval(tile._scramble);
  tile._scramble = 0;
  if (tile._count) cancelAnimationFrame(tile._count);
}

function runCount(tile) {
  tile.querySelectorAll("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    if (reduced) {
      el.textContent = String(end);
      return;
    }
    const t0 = performance.now();
    const step = (now) => {
      if (!tile.classList.contains("is-on")) return;
      const p = Math.min(1, (now - t0) / 900);
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) tile._count = requestAnimationFrame(step);
    };
    el.textContent = "0";
    tile._count = requestAnimationFrame(step);
  });
}

function runScramble(tile) {
  const el = tile.querySelector("[data-scramble]");
  if (!el) return;
  const finalText = el.dataset.scramble;
  if (reduced) {
    el.textContent = finalText;
    return;
  }
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let frame = 0;
  if (tile._scramble) clearInterval(tile._scramble);
  tile._scramble = setInterval(() => {
    frame += 1;
    el.textContent = [...finalText].map((ch, i) => {
      if (ch === " ") return " ";
      return frame > i + 6 ? ch : alphabet[Math.floor(Math.random() * alphabet.length)];
    }).join("");
    if (frame > 18) {
      clearInterval(tile._scramble);
      el.textContent = finalText;
    }
  }, 45);
}

function runOnce(tile) {
  runCount(tile);
  runScramble(tile);
}

function resetInteractive(tile) {
  tile.dataset.i = "0";
  const track = tile.querySelector(".car-track");
  if (track) track.style.transform = "";
  tile.querySelectorAll(".drawer, .mega, .sheet").forEach((el) => { el.hidden = true; });
  tile.querySelectorAll(".flip").forEach((el) => {
    el.classList.remove("is-flipped");
    el.setAttribute("aria-pressed", "false");
  });
  tile.querySelectorAll("[data-act='acc']").forEach((btn) => {
    btn.setAttribute("aria-expanded", "false");
    if (btn.nextElementSibling) btn.nextElementSibling.hidden = true;
  });
  tile.querySelectorAll("[data-act='tab']").forEach((btn, index) => {
    btn.setAttribute("aria-selected", index === 0 ? "true" : "false");
  });
  const panel = tile.querySelector("[data-panel]");
  if (panel && panel.dataset.a) panel.textContent = panel.dataset.a;
  tile.querySelectorAll("[data-act='toggle']").forEach((btn) => btn.setAttribute("aria-pressed", "false"));
  tile.querySelectorAll("[data-act='seg']").forEach((btn, index) => {
    btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
  });
  tile.querySelectorAll(".exp").forEach((el) => {
    el.classList.remove("is-open");
    el.setAttribute("aria-expanded", "false");
  });
  tile.querySelectorAll(".scroller").forEach((el) => { el.scrollTop = 0; });
  const topBtn = tile.querySelector("[data-act='top']");
  if (topBtn) topBtn.hidden = true;
  const ba = tile.querySelector(".ba");
  if (ba) {
    ba.style.setProperty("--pos", "55%");
    const input = ba.querySelector("input");
    if (input) input.value = "55";
  }
  tile.querySelectorAll(".spy i").forEach((dot, index) => dot.classList.toggle("on", index === 0));
}

function replay(tile) {
  stopExtra(tile);
  resetInteractive(tile);
  tile.classList.remove("is-on");
  void tile.offsetWidth;
  tile.classList.add("is-on");
  if (tile.dataset.hover === "1") {
    tile.classList.add("is-hot");
    clearTimeout(tile._hot);
    tile._hot = setTimeout(() => tile.classList.remove("is-hot"), 1600);
  }
  runOnce(tile);
}

function bindActs(tile) {
  tile.querySelectorAll("[data-act]").forEach((control) => {
    control.addEventListener("click", (event) => {
      event.stopPropagation();
      const act = control.dataset.act;
      if (act === "lightbox" || act === "drawer" || act === "mega") {
        const panel = tile.querySelector(act === "lightbox" ? ".sheet" : act === "drawer" ? ".drawer" : ".mega");
        panel.hidden = !panel.hidden;
      } else if (act === "flip") {
        const on = control.classList.toggle("is-flipped");
        control.setAttribute("aria-pressed", on ? "true" : "false");
      } else if (act === "acc") {
        const panel = control.nextElementSibling;
        const willOpen = panel.hidden;
        tile.querySelectorAll("[data-act='acc']").forEach((btn) => {
          btn.setAttribute("aria-expanded", "false");
          if (btn.nextElementSibling) btn.nextElementSibling.hidden = true;
        });
        if (willOpen) {
          panel.hidden = false;
          control.setAttribute("aria-expanded", "true");
        }
      } else if (act === "tab") {
        tile.querySelectorAll("[data-act='tab']").forEach((btn) => btn.setAttribute("aria-selected", "false"));
        control.setAttribute("aria-selected", "true");
        const panel = tile.querySelector("[data-panel]");
        if (panel) panel.textContent = control.dataset.label;
      } else if (act === "car") {
        const track = tile.querySelector(".car-track");
        const n = track.children.length;
        let i = Number(tile.dataset.i || 0) + Number(control.dataset.dir);
        i = (i + n) % n;
        tile.dataset.i = String(i);
        track.style.transform = `translateX(${-i * 100}%)`;
      } else if (act === "expand") {
        const on = control.classList.toggle("is-open");
        control.setAttribute("aria-expanded", on ? "true" : "false");
      } else if (act === "toggle") {
        const on = control.getAttribute("aria-pressed") !== "true";
        control.setAttribute("aria-pressed", on ? "true" : "false");
      } else if (act === "seg") {
        tile.querySelectorAll("[data-act='seg']").forEach((btn) => btn.setAttribute("aria-pressed", "false"));
        control.setAttribute("aria-pressed", "true");
      } else if (act === "top") {
        tile.querySelector(".scroller")?.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }
    });
  });

  const ba = tile.querySelector(".ba input");
  if (ba) {
    ba.addEventListener("input", () => {
      ba.closest(".ba").style.setProperty("--pos", `${ba.value}%`);
    });
  }

  const spy = tile.querySelector("[data-spy]");
  if (spy) {
    spy.addEventListener("scroll", () => {
      const dots = [...tile.querySelectorAll(".spy i")];
      const span = spy.scrollHeight - spy.clientHeight || 1;
      const index = Math.min(dots.length - 1, Math.floor((spy.scrollTop / span) * dots.length));
      dots.forEach((dot, n) => dot.classList.toggle("on", n === index));
    }, { passive: true });
  }

  const topScroll = tile.querySelector("[data-top]");
  if (topScroll) {
    const btn = tile.querySelector("[data-act='top']");
    topScroll.addEventListener("scroll", () => {
      if (btn) btn.hidden = topScroll.scrollTop < 20;
    }, { passive: true });
  }
}

function placePointer(stage, event) {
  if (reduced) return;
  const rect = stage.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  stage.querySelectorAll(".follow").forEach((el, index) => {
    el.style.transform = `translate(${x - index * 12}px, ${y}px) translate(-50%, -50%)`;
  });
  const spot = stage.querySelector(".spot");
  if (spot) {
    spot.style.setProperty("--x", `${x}px`);
    spot.style.setProperty("--y", `${y}px`);
  }
}

function bindPointer(tile) {
  const stage = tile.querySelector(".stage");
  const card = tile.querySelector("[data-tilt]");
  if (card) {
    const tilt = (event) => {
      if (reduced) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
    };
    card.addEventListener("pointermove", tilt);
    card.addEventListener("pointerdown", tilt);
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  }
  if (tile.querySelector(".follow, .spot")) {
    stage.addEventListener("pointermove", (event) => placePointer(stage, event));
    stage.addEventListener("pointerdown", (event) => placePointer(stage, event));
  }
}

tiles.forEach((tile) => {
  tile.querySelector(".pick").addEventListener("click", () => toggle(tile));
  const stage = tile.querySelector(".stage");
  stage.addEventListener("click", (event) => {
    if (event.target.closest("button, a, input, label, select, textarea")) return;
    if (tile.dataset.replay === "1" || tile.dataset.hover === "1") replay(tile);
  });
  tile.querySelector(".replay")?.addEventListener("click", (event) => {
    event.stopPropagation();
    replay(tile);
  });
  bindActs(tile);
  bindPointer(tile);
});

const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const tile = entry.target;
    if (entry.isIntersecting) {
      if (!tile.classList.contains("is-on")) {
        tile.classList.add("is-on");
        runOnce(tile);
      }
    } else {
      tile.classList.remove("is-on", "is-hot");
      stopExtra(tile);
    }
  });
}, { threshold: 0.45 });

tiles.forEach((tile) => io.observe(tile));

function applyFilter() {
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll(".cat").forEach((section) => {
    const catOk = cat === "all" || section.dataset.cat === cat;
    let any = false;
    section.querySelectorAll(".tile").forEach((tile) => {
      const blob = `${tile.dataset.name} ${tile.querySelector("p").textContent}`.toLowerCase();
      const match = catOk && (!q || blob.includes(q));
      tile.hidden = !match;
      if (match) {
        any = true;
        shown += 1;
      }
    });
    section.hidden = !any;
  });
  empty.hidden = shown !== 0;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", (event) => {
    event.preventDefault();
    cat = tab.dataset.cat;
    tabs.forEach((item) => item.setAttribute("aria-current", item === tab ? "true" : "false"));
    applyFilter();
    if (cat !== "all") {
      document.getElementById(tab.getAttribute("href").slice(1))?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
  });
});

search.addEventListener("input", applyFilter);

const initial = read();
markPicks(initial);
renderBar(initial);
applyFilter();
