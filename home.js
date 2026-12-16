import { site } from "./site.config.js";

const DEFAULT_EMAIL = "websitehostingroot@gmail.com";

function bindText(key, value) {
  document.querySelectorAll(`[data-bind="${key}"]`).forEach((el) => {
    el.textContent = value;
  });
}

bindText("name", site.name);
bindText("legal", site.legalName);
bindText("city", site.city);
bindText("phone", site.phone || "(631) 880-5003");

const email = site.email || DEFAULT_EMAIL;
document.querySelectorAll("[data-bind='email']").forEach((el) => {
  el.textContent = email;
  if (el.tagName === "A") el.href = `mailto:${email}`;
});

document.querySelectorAll("[data-bind='phone']").forEach((phoneLink) => {
  phoneLink.textContent = site.phone || "(631) 880-5003";
  if (!site.phoneTel) return;
  if (phoneLink.tagName === "A") { phoneLink.href = `tel:${site.phoneTel}`; return; }
  const link = document.createElement("a");
  link.href = `tel:${site.phoneTel}`;
  link.textContent = phoneLink.textContent;
  link.dataset.bind = "phone";
  phoneLink.replaceWith(link);
});

document.querySelectorAll("[data-policy]").forEach((el) => {
  const text = site.policy && site.policy[el.dataset.policy];
  if (text) el.textContent = text;
});

document.title = `${site.name} · Custom Website Design & Hosting`;

document.querySelectorAll(".section-menu").forEach((menu) => {
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.open = false;
  });
});

const form = document.getElementById("draft-form");
const success = document.getElementById("draft-success");
const formError = document.getElementById("form-error");
const note = document.getElementById("form-note");
const hasEndpoint = Boolean(site.formEndpoint && site.formEndpoint.startsWith("http"));
const FORM_SUBJECT = "New request from myliferoot.com";

if (form.elements["_subject"]) form.elements["_subject"].value = FORM_SUBJECT;

if (hasEndpoint) {
  form.action = site.formEndpoint;
  form.method = "post";
  if (note) note.textContent = "This comes straight to us. Nothing is charged from this form.";
}

document.querySelectorAll("[data-package]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = form.elements.package;
    if (select && [...select.options].some((option) => option.value === link.dataset.package)) {
      select.value = link.dataset.package;
    }
  });
});

function setError(name, message) {
  const slot = form.querySelector(`[data-error-for="${name}"]`);
  if (slot) slot.textContent = message || "";
  const field = form.elements[name];
  if (!field) return;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}

const FEATURES_KEY = "lr-features";

function selectedFeatureNames() {
  try {
    const data = JSON.parse(localStorage.getItem(FEATURES_KEY) || "[]");
    if (!Array.isArray(data)) return [];
    return data.map((item) => (typeof item === "string" ? item : item && item.name)).filter(Boolean);
  } catch (e) {
    return [];
  }
}

function fillFeatures() {
  const field = form.elements.features;
  if (!field) return;
  field.value = selectedFeatureNames().join("\n");
}

fillFeatures();
window.addEventListener("pageshow", fillFeatures);

function validate() {
  let ok = true;
  const required = [
    ["name", "Please enter your name."],
    ["email", "Please enter your email."],
    ["type", "Please choose what it's for."],
    ["package", "Please choose a package, or “Not sure yet.”"],
    ["message", "Please tell us a little about the project."],
  ];
  ["name", "business", "email", "phone", "type", "package", "message"].forEach((name) => setError(name, ""));
  formError.textContent = "";
  for (const [name, message] of required) {
    const value = String(form.elements[name].value || "").trim();
    if (!value) {
      setError(name, message);
      ok = false;
    }
  }
  const emailValue = String(form.elements.email.value || "").trim();
  if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
    setError("email", "Enter an email like name@example.com.");
    ok = false;
  }
  const phoneRaw = String(form.elements.phone.value || "").trim();
  const phoneDigits = phoneRaw.replace(/\D/g, "");
  if (phoneRaw && phoneDigits.length < 10) {
    setError("phone", "If you add a phone number, use 10 digits. Or leave it blank.");
    ok = false;
  }
  if (!ok) {
    const bad = form.querySelector("[aria-invalid='true']");
    bad?.focus();
  }
  return ok;
}

function showSuccess(kind) {
  form.hidden = true;
  success.hidden = false;
  const sent = kind === "sent";
  success.innerHTML = sent
    ? `<h3>Thank you.</h3><p>We have your note, and we'll use it to start the free draft. Nothing is charged from this form.</p>`
    : `<h3>Your email app should open.</h3><p>The note is addressed to <a href="mailto:${email}">${email}</a>. Send it when you're ready. If nothing opened, you're welcome to write to that address yourself.</p>`;
  success.tabIndex = -1;
  success.focus();
  document.getElementById("announce").textContent = sent
    ? "Thank you. We received your request."
    : "Email draft ready to send.";
}

function showSendError() {
  const link = document.createElement("a");
  link.href = `mailto:${email}`;
  link.textContent = email;
  formError.replaceChildren(
    "We couldn’t send that through the form. Email ",
    link,
    " instead, and we’ll take it from there.",
  );
}

function watchHeader() {
  const header = document.querySelector(".home-header");
  if (!header) return;
  let ticking = false;
  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
  update();
}

function watchReveals() {
  const nodes = [...document.querySelectorAll("[data-reveal]")];
  if (!nodes.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) {
    nodes.forEach((node) => node.classList.add("is-in"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px 8% 0px" });
  nodes.forEach((node) => observer.observe(node));
}

const plusRange = document.getElementById("plus-range");
const plusPrice = document.getElementById("plus-price");
const plusHours = document.getElementById("plus-hours");
const plusFrom = document.getElementById("plus-from");
if (plusRange && plusPrice && plusHours) {
  const showPlus = () => {
    const hours = Number(plusRange.value);
    const price = 99.99 + 60 * (hours - 6);
    plusHours.textContent = String(hours);
    plusPrice.textContent = `$${price.toFixed(2)}`;
    plusRange.setAttribute("aria-valuenow", String(hours));
    if (plusFrom) plusFrom.hidden = hours !== 7;
  };
  plusRange.addEventListener("input", showPlus);
  showPlus();
}

watchHeader();
watchReveals();

const templateNames = {
  "restaurant/": "vt-finch",
  "yards/": "vt-yards",
  "halden/": "vt-halden",
  "rowe/": "vt-rowe",
  "wren/": "vt-wren",
};

function armTemplateLink(event) {
  const link = event.target.closest("a[href]");
  if (!link) return;
  const name = templateNames[link.getAttribute("href")];
  if (!name) return;
  document.querySelectorAll("[data-vt]").forEach((img) => {
    img.style.viewTransitionName = "none";
  });
  const img = link.closest(".work-card")?.querySelector("[data-vt]");
  if (img) img.style.viewTransitionName = name;
  try { sessionStorage.setItem("lr-vt", name); } catch (e) {}
}

document.addEventListener("pointerdown", armTemplateLink, true);
document.addEventListener("click", armTemplateLink, true);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validate()) return;
  if (String(form.elements._gotcha.value || "").trim()) return;

  const payload = new FormData(form);
  payload.set("email", String(form.elements.email.value || "").trim());
  payload.set("_subject", FORM_SUBJECT);

  if (!hasEndpoint) {
    const lines = [
      `Name: ${payload.get("name")}`,
      `Project: ${payload.get("business")}`,
      `Email: ${payload.get("email")}`,
      `Phone: ${payload.get("phone")}`,
      `Type: ${payload.get("type")}`,
      `Package: ${payload.get("package")}`,
      `Website: ${payload.get("website") || "(none)"}`,
      `Features:\n${payload.get("features") || "(none)"}`,
      "",
      String(payload.get("message") || ""),
    ];
    const href = `mailto:${email}?subject=${encodeURIComponent(`Free draft — ${payload.get("business")}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
    showSuccess("mailto");
    window.location.href = href;
    return;
  }

  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const response = await fetch(site.formEndpoint, {
      method: "POST",
      body: payload,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(String(response.status));
    showSuccess("sent");
  } catch {
    showSendError();
    button.disabled = false;
  }
});
