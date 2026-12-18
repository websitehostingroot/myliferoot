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

const questionForm = document.getElementById("question-form");
const orderForm = document.getElementById("draft-form");
const note = document.getElementById("form-note");
const hasEndpoint = Boolean(site.formEndpoint && site.formEndpoint.startsWith("http"));
const QUESTION_SUBJECT = "Question from myliferoot.com";
const ORDER_SUBJECT = "New Order from myliferoot.com";

function prepareForm(form, subject) {
  if (!form) return;
  if (form.elements["_subject"]) form.elements["_subject"].value = subject;
  if (!hasEndpoint) return;
  form.action = site.formEndpoint;
  form.method = "post";
}

prepareForm(questionForm, QUESTION_SUBJECT);
prepareForm(orderForm, ORDER_SUBJECT);
if (hasEndpoint && note) note.textContent = "This comes straight to us. Nothing is charged from this form.";

document.querySelectorAll("[data-website], [data-plan]").forEach((link) => {
  link.addEventListener("click", () => {
    const pick = (name, value) => {
      const select = orderForm?.elements[name];
      if (select && value && [...select.options].some((option) => option.value === value)) {
        select.value = value;
      }
    };
    pick("website_package", link.dataset.website);
    pick("monthly_plan", link.dataset.plan);
  });
});

const addonMenu = document.getElementById("addon-menu");
const addonSummary = document.getElementById("addon-summary");

function refreshAddons() {
  if (!addonSummary || !orderForm) return;
  const count = orderForm.querySelectorAll('input[name="addons"]:checked').length;
  addonSummary.textContent = count
    ? `Additional Services (${count} selected)`
    : "Additional Services (Optional)";
}

orderForm?.querySelectorAll('input[name="addons"]').forEach((box) => {
  box.addEventListener("change", refreshAddons);
});

document.querySelectorAll("[data-addon]").forEach((link) => {
  link.addEventListener("click", () => {
    const box = orderForm?.querySelector(`input[name="addons"][value="${link.dataset.addon}"]`);
    if (box) box.checked = true;
    if (addonMenu) addonMenu.open = true;
    refreshAddons();
  });
});

const seoModal = document.getElementById("seo-modal");
let seoReturn = null;
function closeSeo() {
  if (!seoModal || seoModal.hidden) return;
  seoModal.hidden = true;
  if (seoReturn) seoReturn.focus();
}
document.querySelectorAll("[data-seo-open]").forEach((button) => {
  button.addEventListener("click", () => {
    seoReturn = button;
    seoModal.hidden = false;
    seoModal.querySelector(".seo-dialog")?.focus();
  });
});
seoModal?.addEventListener("click", (event) => {
  if (event.target.closest("[data-seo-close]")) closeSeo();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSeo();
});

function setError(form, name, message) {
  const slot = form.querySelector(`[data-error-for="${name}"]`);
  if (slot) slot.textContent = message || "";
  const field = form.elements[name];
  if (!field) return;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
}

function checkEmail(form, ok) {
  const emailValue = String(form.elements.email.value || "").trim();
  if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
    setError(form, "email", "Enter an email like name@example.com.");
    return false;
  }
  return ok;
}

function checkPhone(form, ok) {
  const phoneRaw = String(form.elements.phone?.value || "").trim();
  const phoneDigits = phoneRaw.replace(/\D/g, "");
  if (phoneRaw && phoneDigits.length < 10) {
    setError(form, "phone", "If you add a phone number, use 10 digits. Or leave it blank.");
    return false;
  }
  return ok;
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
  const field = orderForm?.elements.features;
  if (!field) return;
  field.value = selectedFeatureNames().join("\n");
}

fillFeatures();
window.addEventListener("pageshow", fillFeatures);

function validateQuestion() {
  let ok = true;
  ["name", "email", "phone", "question"].forEach((name) => setError(questionForm, name, ""));
  document.getElementById("question-error").textContent = "";
  const required = [
    ["name", "Please enter your name."],
    ["email", "Please enter your email."],
    ["question", "Please enter your question."],
  ];
  for (const [name, message] of required) {
    if (!String(questionForm.elements[name].value || "").trim()) {
      setError(questionForm, name, message);
      ok = false;
    }
  }
  ok = checkEmail(questionForm, ok);
  ok = checkPhone(questionForm, ok);
  if (!ok) questionForm.querySelector("[aria-invalid='true']")?.focus();
  return ok;
}

function validateOrder() {
  let ok = true;
  const required = [
    ["name", "Please enter your name."],
    ["email", "Please enter your email."],
    ["website_package", "Please choose a website."],
    ["monthly_plan", "Please choose a monthly plan."],
    ["message", "Please tell us a little about the project."],
  ];
  ["name", "business", "email", "phone", "website_package", "monthly_plan", "message"].forEach((name) => setError(orderForm, name, ""));
  document.getElementById("form-error").textContent = "";
  for (const [name, message] of required) {
    if (!String(orderForm.elements[name].value || "").trim()) {
      setError(orderForm, name, message);
      ok = false;
    }
  }
  ok = checkEmail(orderForm, ok);
  ok = checkPhone(orderForm, ok);
  if (!ok) orderForm.querySelector("[aria-invalid='true']")?.focus();
  return ok;
}

function showSuccess(form, success, sent, message) {
  form.hidden = true;
  success.hidden = false;
  success.innerHTML = sent
    ? `<h3>Thank you.</h3><p>${message}</p>`
    : `<h3>Your email app should open.</h3><p>The note is addressed to <a href="mailto:${email}">${email}</a>. Send it when you're ready. If nothing opened, you're welcome to write to that address yourself.</p>`;
  success.tabIndex = -1;
  success.focus();
  document.getElementById("announce").textContent = sent
    ? "Thank you. We received your message."
    : "Email draft ready to send.";
}

function showSendError(formError) {
  const link = document.createElement("a");
  link.href = `mailto:${email}`;
  link.textContent = email;
  formError.replaceChildren(
    "We couldn’t send that through the form. Email ",
    link,
    " instead, and we’ll take it from there.",
  );
}

async function submitForm(form, validate, subject, success, formError, mailtoLines, thanks) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validate()) return;
    if (String(form.elements._gotcha.value || "").trim()) return;

    const payload = new FormData(form);
    payload.set("email", String(form.elements.email.value || "").trim());
    payload.set("_subject", subject);

    if (!hasEndpoint) {
      const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoLines(payload).join("\n"))}`;
      showSuccess(form, success, false, thanks);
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
      showSuccess(form, success, true, thanks);
    } catch {
      showSendError(formError);
      button.disabled = false;
    }
  });
}

if (questionForm) {
  submitForm(
    questionForm,
    validateQuestion,
    QUESTION_SUBJECT,
    document.getElementById("question-success"),
    document.getElementById("question-error"),
    (payload) => [
      `Name: ${payload.get("name")}`,
      `Email: ${payload.get("email")}`,
      `Phone: ${payload.get("phone") || "(none)"}`,
      "",
      String(payload.get("question") || ""),
    ],
    "We have your question and we'll reply by email. Nothing is charged from this form.",
  );
}

if (orderForm) {
  submitForm(
    orderForm,
    validateOrder,
    ORDER_SUBJECT,
    document.getElementById("draft-success"),
    document.getElementById("form-error"),
    (payload) => [
      `Name: ${payload.get("name")}`,
      `Project: ${payload.get("business")}`,
      `Email: ${payload.get("email")}`,
      `Phone: ${payload.get("phone")}`,
      `Website package: ${payload.get("website_package")}`,
      `Monthly plan: ${payload.get("monthly_plan")}`,
      `Current website: ${payload.get("website") || "(none)"}`,
      `Features:\n${payload.get("features") || "(none)"}`,
      `Additional services: ${payload.getAll("addons").join(", ") || "(none)"}`,
      "",
      String(payload.get("message") || ""),
    ],
    "We have your order, and we'll use it to start the free draft. Nothing is charged from this form.",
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
    const price = 99.99 + 60 * (hours - 4);
    plusHours.textContent = String(hours);
    plusPrice.textContent = price.toLocaleString("en-US", { style: "currency", currency: "USD" });
    plusRange.setAttribute("aria-valuenow", String(hours));
    if (plusFrom) plusFrom.hidden = hours !== 5;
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
  "daycare/": "vt-daycare",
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

