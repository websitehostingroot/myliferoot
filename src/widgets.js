/** Shared helpers for every template. */

export function escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}

export function money(amount) {
  const n = Number(amount) || 0;
  const digits = Number.isInteger(n) ? 0 : 2;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function loadStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode */
  }
}

export function announce(message) {
  const el = document.getElementById("announce");
  if (!el) return;
  el.textContent = "";
  window.setTimeout(() => {
    el.textContent = message;
  }, 30);
}

export function refCode(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function atNoon(date) {
  const copy = new Date(date);
  copy.setHours(12, 0, 0, 0);
  return copy;
}

export function addDays(date, days) {
  const copy = atNoon(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatClock(fraction) {
  const total = Math.round(fraction * 60);
  const h24 = Math.floor(total / 60);
  const min = total % 60;
  const suffix = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 || 12;
  const mm = min === 0 ? "" : `:${String(min).padStart(2, "0")}`;
  return `${h12}${mm} ${suffix}`;
}

export function longDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** Next `count` calendar days, each marked open/closed by predicate(date). */
export function upcomingDays(count, isOpen) {
  const start = atNoon(new Date());
  const days = [];
  for (let i = 0; i < count; i += 1) {
    const date = addDays(start, i);
    days.push({
      iso: isoDate(date),
      weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
      month: date.toLocaleDateString("en-US", { month: "short" }),
      num: date.getDate(),
      open: isOpen ? isOpen(date) : true,
      date,
    });
  }
  return days;
}

export function slotsFor(date, blocks, { leadHours = 0 } = {}) {
  const block = blocks.find((item) => item.days?.includes(date.getDay()));
  if (!block || block.closed) return [];
  const step = block.step || 0.5;
  const out = [];
  const isToday = isoDate(date) === isoDate(new Date());
  const now = new Date();
  const cutoff = now.getHours() + now.getMinutes() / 60 + leadHours;
  for (let t = block.start; t < block.end; t += step) {
    if (isToday && t < cutoff) continue;
    out.push({ value: String(t), label: formatClock(t) });
  }
  return out;
}

export function bindBusiness(business) {
  const set = (key, apply) => {
    document.querySelectorAll(`[data-bind="${key}"]`).forEach(apply);
  };
  set("name", (el) => {
    el.textContent = business.name;
  });
  set("phone", (el) => {
    el.textContent = business.phone;
    if (el.tagName === "A") el.href = `tel:${business.phoneTel}`;
  });
  set("email", (el) => {
    el.textContent = business.email;
    if (el.tagName === "A") el.href = `mailto:${business.email}`;
  });
  set("street", (el) => {
    el.textContent = business.street;
  });
  set("city", (el) => {
    el.textContent = business.city;
  });
}

export function renderHours(target, hours) {
  if (!target) return;
  target.innerHTML = hours
    .map(
      (row) =>
        `<li><span>${escape(row.label)}</span><span>${escape(row.value)}</span></li>`
    )
    .join("");
}

export function choiceRadios(name, options, { checked, day = false } = {}) {
  return options
    .map((option) => {
      const on = option.value === checked;
      const disabled = option.disabled ? "disabled" : "";
      const cls = day ? "choice day" : "choice";
      return `<label class="${cls}">
        <input type="radio" name="${escape(name)}" value="${escape(option.value)}" ${on ? "checked" : ""} ${disabled}>
        <span>${option.html || escape(option.label)}</span>
      </label>`;
    })
    .join("");
}

export function dayRadios(name, days, checked) {
  return choiceRadios(
    name,
    days.map((day) => ({
      value: day.iso,
      disabled: !day.open,
      html: `<small>${escape(day.weekday)}</small><strong>${day.num}</strong>${day.open ? "" : '<em>Closed</em>'}`,
    })),
    { checked, day: true }
  );
}

export function setError(form, name, message) {
  const el = form.querySelector(`[data-error-for="${name}"]`);
  if (el) el.textContent = message || "";
  const group = form.querySelector(`[data-group="${name}"]`);
  if (group) {
    if (message) group.setAttribute("aria-invalid", "true");
    else group.removeAttribute("aria-invalid");
  }
  form.querySelectorAll(`[name="${CSS.escape(name)}"]`).forEach((field) => {
    if (message && !field.disabled) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  });
}

export function clearErrors(form) {
  form.querySelectorAll("[data-error-for]").forEach((el) => {
    el.textContent = "";
  });
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
}

export function requireText(form, name, label) {
  const field = form.elements[name];
  const value = field ? String(field.value || "").trim() : "";
  if (!value) {
    setError(form, name, `Enter ${label}.`);
    return null;
  }
  setError(form, name, "");
  return value;
}

export function requireEmail(form, name) {
  const value = requireText(form, name, "an email");
  if (!value) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    setError(form, name, "Enter an email like name@example.com.");
    return null;
  }
  return value;
}

export function requirePhone(form, name) {
  const value = requireText(form, name, "a phone number");
  if (!value) return null;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 10) {
    setError(form, name, "Enter a 10-digit phone number.");
    return null;
  }
  return value;
}

export function requireChecked(form, name, message) {
  const picked = form.querySelector(`[name="${CSS.escape(name)}"]:checked`);
  if (!picked || picked.disabled) {
    setError(form, name, message);
    return null;
  }
  setError(form, name, "");
  return picked.value;
}

export function firstInvalid(form) {
  const bad = form.querySelector("[aria-invalid='true']");
  if (!bad) return;
  if (bad.matches("[data-group]")) {
    bad.focus();
    return;
  }
  if (bad.matches("input, select, textarea") && !bad.disabled) {
    bad.focus();
    return;
  }
  bad.focus();
}

export function showSuccess(form, panel, html) {
  form.hidden = true;
  panel.hidden = false;
  panel.innerHTML = html;
  panel.tabIndex = -1;
  panel.focus();
}

export function starSvg(on) {
  return `<svg class="star ${on ? "on" : "off"}" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.8 12.4 7l5.6.5-4.3 3.6 1.3 5.4L10 13.6 4.9 16.5l1.3-5.4L2 7.5 7.6 7 10 1.8z"/></svg>`;
}

export function stars(count) {
  const n = Math.max(0, Math.min(5, Number(count) || 0));
  const icons = [1, 2, 3, 4, 5].map((i) => starSvg(i <= n)).join("");
  return `<span class="stars" role="img" aria-label="${n} out of 5 stars">${icons}</span>`;
}

export function starPicker() {
  const radios = [1, 2, 3, 4, 5]
    .map(
      (n) => `<label class="star-hit">
        <input type="radio" name="rating" value="${n}">
        <span class="visually-hidden">${n} star${n > 1 ? "s" : ""}</span>
        ${starSvg(true)}
      </label>`
    )
    .join("");
  return `<fieldset class="star-input" data-group="rating">
    <legend>Rating</legend>
    <div class="star-row">${radios}</div>
    <small class="lrx-error" data-error-for="rating"></small>
  </fieldset>`;
}

function paintStarPicker(picker) {
  if (!picker) return;
  const value = Number(picker.querySelector("input:checked")?.value || 0);
  const hover = Number(picker.dataset.hover || 0);
  const show = hover || value;
  picker.querySelectorAll(".star-hit").forEach((label) => {
    const n = Number(label.querySelector("input").value);
    label.classList.toggle("is-on", n <= show);
  });
}

export function mountReviews(root, { storageKey, seed, title, lede }) {
  if (!root) return;
  const mine = loadStore(storageKey, []);
  root.innerHTML = `
    <div class="section-head">
      <p class="kicker">Reviews</p>
      <h2>${escape(title)}</h2>
      <p class="lede">${escape(lede)}</p>
      <p class="review-avg" aria-live="polite"></p>
    </div>
    <div class="review-layout">
      <div class="review-list"></div>
      <form class="review-form" novalidate>
        <h3>Leave a review</h3>
        ${starPicker()}
        <label class="field">
          <span>Name or initials</span>
          <input name="name" maxlength="40" required autocomplete="nickname" aria-describedby="${storageKey}-name-err">
          <small class="lrx-error" id="${storageKey}-name-err" data-error-for="name"></small>
        </label>
        <label class="field">
          <span>How was it?</span>
          <textarea name="text" maxlength="600" required rows="4" aria-describedby="${storageKey}-text-err"></textarea>
          <small class="lrx-error" id="${storageKey}-text-err" data-error-for="text"></small>
        </label>
        <button class="btn" type="submit">Post review</button>
        <button class="text-btn" type="button" data-clear-reviews>Remove reviews added in this browser</button>
        <p class="fine">Posts stay on this page, in this browser. The quotes already here are fictional.</p>
      </form>
    </div>`;

  const list = root.querySelector(".review-list");
  const form = root.querySelector("form");
  const picker = form.querySelector(".star-input");

  function render() {
    const all = [...mine, ...seed];
    const avg = all.length ? all.reduce((sum, review) => sum + review.rating, 0) / all.length : 0;
    root.querySelector(".review-avg").textContent = all.length
      ? `${avg.toFixed(1)} average · ${all.length} ${all.length === 1 ? "review" : "reviews"}`
      : "No reviews yet.";
    list.innerHTML = all
      .map(
        (review) => `<article class="review-card${review.local ? " is-new" : ""}">
          <div class="review-top">${stars(review.rating)}<span class="when">${escape(review.when)}</span></div>
          <p>${escape(review.text)}</p>
          <p class="by">${escape(review.name)}</p>
        </article>`
      )
      .join("");
  }

  picker.addEventListener("change", () => paintStarPicker(picker));
  picker.addEventListener("mouseover", (event) => {
    const label = event.target.closest(".star-hit");
    picker.dataset.hover = label ? label.querySelector("input").value : "";
    paintStarPicker(picker);
  });
  picker.addEventListener("mouseleave", () => {
    picker.dataset.hover = "";
    paintStarPicker(picker);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(form);
    const rating = requireChecked(form, "rating", "Choose a star rating.");
    const name = requireText(form, "name", "a name or initials");
    const text = requireText(form, "text", "a short review");
    if (text && text.length < 8) setError(form, "text", "Write at least a short sentence.");
    if (!rating || !name || !text || text.length < 8) {
      firstInvalid(form);
      return;
    }
    mine.unshift({ name, rating: Number(rating), text, when: "Just now", local: true });
    saveStore(storageKey, mine);
    form.reset();
    paintStarPicker(picker);
    render();
    const card = list.querySelector(".review-card");
    if (card) {
      card.tabIndex = -1;
      card.focus();
    }
    announce("Your review is now on this page.");
  });

  root.querySelector("[data-clear-reviews]").addEventListener("click", () => {
    mine.splice(0, mine.length);
    saveStore(storageKey, mine);
    render();
    announce("Reviews added in this browser were removed.");
  });

  render();
}

export function watchReveal() {
  const nodes = [...document.querySelectorAll("[data-reveal]")];
  if (!nodes.length) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    nodes.forEach((node) => node.classList.add("is-in"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  nodes.forEach((node) => observer.observe(node));
}

export function closeSectionMenus() {
  document.querySelectorAll(".section-menu").forEach((menu) => {
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) menu.open = false;
    });
  });
}

export function mountCompare(container) {
  const range = container.querySelector('input[type="range"]');
  const top = container.querySelector(".compare-top");
  if (!range || !top) return;
  const sync = () => {
    container.style.setProperty("--frame", `${container.clientWidth}px`);
    container.style.setProperty("--pos", `${range.value}%`);
    top.style.width = `${range.value}%`;
    range.setAttribute("aria-valuetext", `Showing ${range.value} percent of the before photo`);
  };
  range.addEventListener("input", sync);
  if ("ResizeObserver" in window) new ResizeObserver(sync).observe(container);
  sync();
}

export function monthlyPayment(principal, annualRate, years) {
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  const r = annualRate / 100 / 12;
  if (r === 0) return principal / n;
  const factor = (1 + r) ** n;
  return (principal * r * factor) / (factor - 1);
}

export function parseDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
