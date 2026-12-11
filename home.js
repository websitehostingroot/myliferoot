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

document.title = `${site.name} · Websites for small businesses`;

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

if (hasEndpoint && note) {
  note.textContent = "The request is sent through the form address in site.config.js. No payment is taken here.";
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

function validate() {
  let ok = true;
  const required = [
    ["name", "Enter your name."],
    ["business", "Enter the business name."],
    ["email", "Enter your email."],
    ["phone", "Enter a phone number."],
    ["type", "Choose a business type."],
    ["package", "Choose a package, or “Not sure yet.”"],
    ["message", "Tell us a little about the business."],
  ];
  required.forEach(([name]) => setError(name, ""));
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
  const phoneDigits = String(form.elements.phone.value || "").replace(/\D/g, "");
  if (form.elements.phone.value.trim() && phoneDigits.length < 10) {
    setError("phone", "Enter a 10-digit phone number.");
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
    ? `<h3>Request sent.</h3><p>We’ll use it to start the free draft. There is no payment on this form.</p>`
    : `<h3>Your email app should open.</h3><p>The message is addressed to <a href="mailto:${email}">${email}</a>. Send it to finish the request. If nothing opened, write to that address yourself.</p>`;
  success.tabIndex = -1;
  success.focus();
  document.getElementById("announce").textContent = sent
    ? "Request sent."
    : "Email draft ready to send.";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validate()) return;
  if (String(form.elements._gotcha.value || "").trim()) return;

  const payload = new FormData(form);
  payload.set("_subject", `Free draft request from ${payload.get("business")}`);

  if (!hasEndpoint) {
    const lines = [
      `Name: ${payload.get("name")}`,
      `Business: ${payload.get("business")}`,
      `Email: ${payload.get("email")}`,
      `Phone: ${payload.get("phone")}`,
      `Type: ${payload.get("type")}`,
      `Package: ${payload.get("package")}`,
      `Website: ${payload.get("website") || "(none)"}`,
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
    formError.textContent = `The form service didn’t accept that. Write to ${email} instead.`;
    button.disabled = false;
  }
});
