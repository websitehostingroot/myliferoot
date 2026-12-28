import { site } from "./site.config.js";
import { mountOrderCustomizer, readStyle, saveStyle, styleFromSearch, styleSummary } from "./assets/js/customizer.js";
import { getReferralState, recordReferralUse, getAuthState, markDraftSubmitted, markNeedsVerification, submitDraftRequest } from "./assets/js/referrals.js";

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
const checkupForm = document.getElementById("checkup-form");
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
if (hasEndpoint && note) note.textContent = "Ask a Question comes straight to us. Place an Order sends your project details, then continues to Stripe Checkout for Basic Website and Advanced Storefront.";

const CONTACT_FOLDS = new Set(["question", "order", "checkup"]);

function contactFold(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  return el.matches("details.contact-fold") ? el : el.closest("details.contact-fold");
}

function openContactFold(id, scroll) {
  const fold = contactFold(id);
  if (!fold) {
    if (id === "draft" || id === "contact") {
      const section = document.getElementById("draft");
      if (section) {
        const top = section.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
      }
    }
    return;
  }
  fold.open = true;
  fold.classList.add("is-in");
  if (window.gsap) {
    window.gsap.killTweensOf(fold);
    window.gsap.set(fold, { autoAlpha: 1, y: 0 });
  }
  if (!scroll) return;
  const top = fold.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
}

function hashTarget() {
  return decodeURIComponent((location.hash || "").replace(/^#/, ""));
}

function openFromHash(scroll) {
  const id = hashTarget();
  if (CONTACT_FOLDS.has(id) || id === "draft" || id === "contact") openContactFold(id, scroll);
}

window.addEventListener("hashchange", () => openFromHash(true));
openFromHash(Boolean(location.hash));

function settleHashOpen() {
  if (!location.hash) return;
  openFromHash(true);
}

window.addEventListener("load", () => {
  settleHashOpen();
  requestAnimationFrame(() => requestAnimationFrame(settleHashOpen));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(settleHashOpen));
  }
  window.setTimeout(settleHashOpen, 300);
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link) return;
  let url;
  try {
    url = new URL(link.href, location.href);
  } catch {
    return;
  }
  if (url.origin !== location.origin || url.pathname !== location.pathname) return;
  const id = decodeURIComponent((url.hash || "").replace(/^#/, ""));
  if (!CONTACT_FOLDS.has(id) && id !== "draft" && id !== "contact") return;
  requestAnimationFrame(() => openContactFold(id, true));
});

document.querySelectorAll("[data-website], [data-plan]").forEach((link) => {
  link.addEventListener("click", () => {
    const pick = (name, value) => {
      const select = orderForm?.elements[name];
      if (select && value && [...select.options].some((option) => option.value === value)) {
        select.value = value;
      }
    };
    if (link.dataset.website === "zero-down") {
      if (orderForm?.elements.payment_option) orderForm.elements.payment_option.value = "zero";
      pick("website_package", "basic");
      pick("monthly_plan", link.dataset.plan || "standard");
    } else {
      if (link.dataset.website && orderForm?.elements.payment_option) orderForm.elements.payment_option.value = "once";
      pick("website_package", link.dataset.website);
      pick("monthly_plan", link.dataset.plan);
    }
    updateOrderTotals();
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

function draftUsedCopy(email) {
  return `You've already submitted your 1 free draft request with ${email}. To follow up or ask a question, use Ask a Question above.`;
}

function formPayloadObject(form) {
  const payload = {};
  new FormData(form).forEach((value, key) => {
    if (key in payload) {
      payload[key] = Array.isArray(payload[key]) ? payload[key].concat(value) : [payload[key], value];
    } else {
      payload[key] = value;
    }
  });
  return payload;
}

function paintDraftAccess() {
  if (!checkupForm) return;
  const auth = getAuthState();
  const verified = Boolean(auth.emailVerified && auth.user?.email);
  const used = Boolean(verified && auth.draftSubmitted);
  const emailField = checkupForm.elements.email;
  const nameField = checkupForm.elements.name;
  const button = checkupForm.querySelector(".form-actions button[type=submit]");
  const signedNote = document.getElementById("checkup-signed");
  const usedNote = document.getElementById("checkup-used");
  if (verified) {
    if (emailField) {
      emailField.value = auth.user.email;
      emailField.readOnly = true;
    }
    if (nameField && !String(nameField.value || "").trim() && auth.user.name) {
      nameField.value = auth.user.name;
    }
    if (signedNote) {
      signedNote.hidden = used;
      signedNote.textContent = used ? "" : `Signed in as ${auth.user.email} · 1 free draft available`;
    }
  } else {
    if (emailField) emailField.readOnly = false;
    if (signedNote) {
      signedNote.hidden = true;
      signedNote.textContent = "";
    }
  }
  if (usedNote) {
    usedNote.hidden = !used;
    usedNote.textContent = used ? draftUsedCopy(auth.user.email) : "";
  }
  if (button) {
    button.hidden = used;
    button.disabled = !verified || used;
  }
}

async function submitForm(form, validate, subject, success, formError, mailtoLines, thanks, options = {}) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (options.draft) {
      const auth = getAuthState();
      if (!auth.emailVerified) {
        form.querySelector("[data-draft-gate] input[name=auth_email]")?.focus();
        return;
      }
      if (auth.draftSubmitted) {
        paintDraftAccess();
        return;
      }
    }
    if (!validate()) return;
    if (String(form.elements._gotcha.value || "").trim()) return;

    const payload = new FormData(form);
    payload.set("email", String(form.elements.email.value || "").trim());
    payload.set("_subject", subject);
    if (form === orderForm) {
      updateOrderTotals();
      payload.set("due_now", document.getElementById("order-due-field").value);
      payload.set("recurring_cost", document.getElementById("order-recurring-field").value);
      payload.set("first_year_total", document.getElementById("order-year-field").value);
      payload.set("billing", document.getElementById("order-billing").value);
      payload.set("customization", document.getElementById("order-custom-field").value);
      const referral = getReferralState();
      if (referral.code) {
        payload.set("referral_code", referral.code);
        payload.set("referral_discount", "5% off sitewide");
      }
    }

    if (!options.draft && !hasEndpoint) {
      const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoLines(payload).join("\n"))}`;
      showSuccess(form, success, false, thanks);
      window.location.href = href;
      return;
    }

    const button = form.querySelector(".form-actions button[type=submit]");
    button.disabled = true;
    try {
      if (options.draft) {
        const body = formPayloadObject(form);
        delete body.auth_name;
        delete body.auth_email;
        delete body.auth_code;
        body.formType = options.formType;
        body.email = String(form.elements.email.value || "").trim();
        const referral = getReferralState();
        if (referral.code) {
          body.referral_code = referral.code;
          body.referral_discount = "5% off sitewide";
        }
        const { response, data } = await submitDraftRequest(body);
        if (response.status === 409 || data.alreadySubmitted) {
          markDraftSubmitted(data.draftSubmittedAt);
          paintDraftAccess();
          return;
        }
        if (response.status === 403 || data.needsVerification) {
          markNeedsVerification();
          paintDraftAccess();
          form.querySelector("[data-draft-gate] input[name=auth_email]")?.focus();
          return;
        }
        if (!response.ok || !data.ok) throw new Error(data.error || String(response.status));
        if (form === orderForm && referral.code) {
          recordReferralUse({
            code: referral.code,
            customerEmail: String(form.elements.email.value || "").trim(),
            customerName: String(form.elements.name.value || "").trim(),
            orderSummary: `${payload.get("due_now")} due now, ${payload.get("first_year_total")} first year`,
          });
        }
        markDraftSubmitted(data.draftSubmittedAt);
        showSuccess(form, success, true, thanks);
        paintDraftAccess();
        return;
      }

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

const STRIPE_LINKS = {
  basic_design_only: "https://buy.stripe.com/cNi9AT7hogUcfZIh2L8so01",
  advanced_design_only: "https://buy.stripe.com/5kQ28rcBI0Ve4h04fZ8so02",
  basic_basic_monthly: "https://buy.stripe.com/9B67sL59gavOeVEbIr8so03",
  basic_basic_annual: "https://buy.stripe.com/cNi6oH59g9rK9Bk4fZ8so04",
  basic_standard_monthly: "https://buy.stripe.com/14A14ncBIcDWfZIbIr8so05",
  basic_standard_annual: "https://buy.stripe.com/28EaEX59gfQ85l4eUD8so06",
  basic_premium_monthly: "https://buy.stripe.com/cNi3cv59g8nGbJs6o78so07",
  basic_premium_annual: "https://buy.stripe.com/7sY3cvfNUbzS5l47sb8so08",
  basic_premium_plus_monthly: "https://buy.stripe.com/14AfZh1X41Zi3cW5k38so09",
  basic_premium_plus_annual: "https://buy.stripe.com/dRm6oHdFM9rK7tc13N8so00",
  advanced_basic_monthly: "https://buy.stripe.com/4gMfZhatA7jC28S7sb8so0a",
  advanced_basic_annual: "https://buy.stripe.com/28E3cv9pw6fybJseUD8so0b",
  advanced_standard_monthly: "https://buy.stripe.com/14A6oH3188nG9Bk5k38so0c",
  advanced_standard_annual: "https://buy.stripe.com/cNi8wPbxE0Ve5l4dQz8so0d",
  advanced_premium_monthly: "https://buy.stripe.com/6oU5kD45c9rK6p83bV8so0e",
  advanced_premium_annual: "https://buy.stripe.com/5kQ3cvgRY9rK7tc3bV8so0f",
  advanced_premium_plus_monthly: "https://buy.stripe.com/00w00j0T0bzS7tc9Aj8so0g",
  advanced_premium_plus_annual: "https://buy.stripe.com/6oU5kD3186fy28S9Aj8so0h",
  zero_down_basic_standard: "https://buy.stripe.com/9B614n7ho5buaFocMv8so0i",
  zero_down_basic_premium: "https://buy.stripe.com/00w8wPbxE9rK6p8aEn8so0j",
  zero_down_advanced_standard: "https://buy.stripe.com/3cI28rgRY6fy7tc8wf8so0k",
  zero_down_advanced_premium: "https://buy.stripe.com/aFa00jfNUgUc7tc9Aj8so0l",
};

function sanitizeReferralCode(code) {
  return String(code || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 200);
}

function stripeLinkKey(pay, website, hosting, billing) {
  const site = website === "storefront" ? "advanced" : "basic";
  if (pay === "zero") {
    if (hosting === "standard" || hosting === "premium") return `zero_down_${site}_${hosting}`;
    return "";
  }
  if (hosting === "design-only") return `${site}_design_only`;
  const plan = hosting === "premium-plus" ? "premium_plus" : hosting;
  const bill = billing === "monthly" ? "monthly" : "annual";
  if (!["basic", "standard", "premium", "premium_plus"].includes(plan)) return "";
  return `${site}_${plan}_${bill}`;
}

function buildStripeCheckoutUrl({ email, referralCode }) {
  if (!orderForm) return "";
  const pay = orderForm.elements.payment_option?.value || "once";
  const website = orderForm.elements.website_package?.value || "";
  const hosting = orderForm.elements.monthly_plan?.value || "";
  const billing = document.getElementById("order-billing")?.value || "annual";
  const key = stripeLinkKey(pay, website, hosting, billing);
  const base = STRIPE_LINKS[key];
  if (!base) return "";
  const url = new URL(base);
  if (email) url.searchParams.set("prefilled_email", email);
  const cleanCode = sanitizeReferralCode(referralCode);
  if (cleanCode) {
    url.searchParams.set("prefilled_promo_code", "LIFEROOT5");
    url.searchParams.set("client_reference_id", cleanCode);
  }
  return url.toString();
}

function selectedAddons() {
  return [...(orderForm?.querySelectorAll('input[name="addons"]:checked') || [])].map((box) => box.value);
}

function paintCheckoutNotes() {
  const notesEl = document.getElementById("order-checkout-notes");
  if (!notesEl || !orderForm) return;
  const website = orderForm.elements.website_package?.value || "";
  const plan = orderForm.elements.monthly_plan?.value || "";
  const hours = Number(orderForm.elements.premium_hours?.value || 5);
  const addons = selectedAddons();
  const notes = [];
  if (website === "custom") {
    notes.push("Custom websites are sent as a quote request. Life Root will follow up with a custom quote.");
  } else {
    if (plan === "premium-plus") {
      notes.push(`You can confirm your extra hours (${Math.max(0, hours - 4)}) on Stripe Checkout.`);
    }
    if (addons.includes("local-seo") || addons.includes("branded-email")) {
      const names = [
        addons.includes("local-seo") ? "Google Business Profile" : "",
        addons.includes("branded-email") ? "Domain & Branded Email Setup" : "",
      ].filter(Boolean);
      notes.push(`You can toggle ${names.join(" and ")} on Stripe Checkout.`);
    }
    if (addons.includes("ai-chat") && plan !== "premium" && plan !== "premium-plus") {
      notes.push("Standalone AI Chat Assistant is billed separately via its own link or invoiced after signup.");
    }
  }
  notesEl.hidden = !notes.length;
  notesEl.textContent = notes.join(" ");
}

function showCheckoutFallback(url) {
  const status = document.getElementById("order-checkout-status");
  if (!status) return;
  status.hidden = false;
  status.replaceChildren("Redirecting to Stripe Checkout. ");
  const link = document.createElement("a");
  link.href = url;
  link.textContent = "Continue to Stripe Checkout";
  status.append(link);
}

function orderMailtoLines(payload) {
  return [
    `Name: ${payload.get("name")}`,
    `Project: ${payload.get("business")}`,
    `Email: ${payload.get("email")}`,
    `Phone: ${payload.get("phone")}`,
    `Payment option: ${payload.get("payment_option")}`,
    `Website package: ${payload.get("website_package")}`,
    `Monthly plan: ${payload.get("monthly_plan")}`,
    `Billing: ${payload.get("billing")}`,
    `Due now: ${payload.get("due_now")}`,
    `Recurring cost: ${payload.get("recurring_cost")}`,
    `First-year total: ${payload.get("first_year_total")}`,
    `Referral code: ${payload.get("referral_code") || "(none)"}`,
    `Referral discount: ${payload.get("referral_discount") || "(none)"}`,
    `Customization: ${payload.get("customization") || "(none)"}`,
    `Current website: ${payload.get("website") || "(none)"}`,
    `Features:\n${payload.get("features") || "(none)"}`,
    `Additional services: ${payload.getAll("addons").join(", ") || "(none)"}`,
    "",
    String(payload.get("message") || ""),
  ];
}

function fillOrderPayload(payload) {
  updateOrderTotals();
  payload.set("email", String(orderForm.elements.email.value || "").trim());
  payload.set("_subject", ORDER_SUBJECT);
  payload.set("due_now", document.getElementById("order-due-field").value);
  payload.set("recurring_cost", document.getElementById("order-recurring-field").value);
  payload.set("first_year_total", document.getElementById("order-year-field").value);
  payload.set("billing", document.getElementById("order-billing").value);
  payload.set("customization", document.getElementById("order-custom-field").value);
  const referral = getReferralState();
  if (referral.code) {
    payload.set("referral_code", referral.code);
    payload.set("referral_discount", "5% off sitewide");
  }
  return referral;
}

if (orderForm) {
  orderForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateOrder()) return;
    if (String(orderForm.elements._gotcha.value || "").trim()) return;

    const payload = new FormData(orderForm);
    const referral = fillOrderPayload(payload);
    const website = String(orderForm.elements.website_package.value || "");
    const pay = String(orderForm.elements.payment_option.value || "once");
    const customQuote = website === "custom" || (pay === "zero" && website === "custom");
    const visitorEmail = String(orderForm.elements.email.value || "").trim();
    const visitorName = String(orderForm.elements.name.value || "").trim();
    const checkoutUrl = customQuote ? "" : buildStripeCheckoutUrl({
      email: visitorEmail,
      referralCode: referral.code,
    });
    if (!customQuote && !checkoutUrl) {
      document.getElementById("form-error").textContent = "Please choose a website and hosting plan that can continue to checkout.";
      return;
    }
    if (customQuote) payload.set("_subject", "Custom Quote Request from myliferoot.com");
    else payload.set("checkout_url", checkoutUrl);

    const button = orderForm.querySelector(".form-actions button[type=submit]");
    const formError = document.getElementById("form-error");
    const success = document.getElementById("draft-success");
    button.disabled = true;
    formError.textContent = "";

    if (!hasEndpoint) {
      const href = `mailto:${email}?subject=${encodeURIComponent(payload.get("_subject"))}&body=${encodeURIComponent(orderMailtoLines(payload).join("\n"))}`;
      showSuccess(orderForm, success, false, "");
      window.location.href = href;
      return;
    }

    try {
      const response = await fetch(site.formEndpoint, {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(String(response.status));
      if (referral.code) {
        recordReferralUse({
          code: referral.code,
          customerEmail: visitorEmail,
          customerName: visitorName,
          orderSummary: `${payload.get("due_now")} due now, ${payload.get("first_year_total")} first year`,
        });
      }
      if (customQuote) {
        showSuccess(
          orderForm,
          success,
          true,
          "We have your custom quote request. Life Root will follow up with a custom quote. Nothing is charged from this form.",
        );
        return;
      }
      showCheckoutFallback(checkoutUrl);
      window.location.href = checkoutUrl;
    } catch {
      showSendError(formError);
      button.disabled = false;
    }
  });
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
    plusHours.textContent = hours === 20 ? "20 (max)" : String(hours);
    plusPrice.textContent = money(price);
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

function money(value) {
  const cents = Math.round(Number(value) * 100 + 1e-6) / 100;
  return cents.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function annualTotal(monthly) {
  return (Math.round(Number(monthly) * 100) * 10) / 100;
}

function monthlyEquivalent(monthly) {
  const annualCents = Math.round(Number(monthly) * 100) * 10;
  return Math.round(annualCents / 12) / 100;
}

let billing = "annual";

function planMonthly(plan, hours) {
  if (plan === "basic") return 29.99;
  if (plan === "standard") return 49.99;
  if (plan === "premium") return 99.99;
  if (plan === "premium-plus") return 99.99 + 60 * (hours - 4);
  return 0;
}

function paintPlanPrices() {
  document.querySelectorAll("#care .amount[data-monthly]").forEach((amount) => {
    const monthly = amount.id === undefined && amount.querySelector("#plus-price")
      ? Number(document.getElementById("plus-price").dataset.monthly || amount.dataset.monthly)
      : Number(amount.dataset.monthly);
    const price = amount.querySelector("#plus-price")
      ? Number(document.getElementById("plus-price").dataset.monthly || "159.99")
      : monthly;
    const span = amount.querySelector("#plus-price") || amount.querySelector("span");
    const small = amount.querySelector("small");
    let year = amount.querySelector(".amount-year");
    if (!year) {
      year = document.createElement("small");
      year.className = "amount-year";
      amount.append(year);
    }
    if (billing === "annual") {
      span.textContent = money(monthlyEquivalent(price));
      if (small) small.textContent = "/ month";
      year.hidden = false;
      year.textContent = `${money(annualTotal(price))} / year`;
    } else {
      span.textContent = money(price);
      if (small) small.textContent = "/ month";
      year.hidden = true;
      year.textContent = "";
    }
  });
  document.querySelectorAll("[data-bill]").forEach((button) => {
    button.classList.toggle("is-on", button.dataset.bill === billing);
  });
  const annualNote = document.getElementById("annual-note");
  if (annualNote) annualNote.hidden = billing !== "annual";
}


const plusPriceNode = document.getElementById("plus-price");
if (plusPriceNode) {
  const syncPlus = () => {
    plusPriceNode.dataset.monthly = String(99.99 + 60 * (Number(document.getElementById("plus-range").value) - 4));
    document.querySelector("#care .price-card .amount[data-monthly='159.99'], #care .amount:has(#plus-price)")?.setAttribute("data-monthly", plusPriceNode.dataset.monthly);
    paintPlanPrices();
  };
  document.getElementById("plus-range")?.addEventListener("input", () => {
    requestAnimationFrame(syncPlus);
  });
}

const ZERO_DOWN = {
  "basic-standard": 119.99,
  "basic-premium": 169.99,
  "storefront-standard": 189.99,
  "storefront-premium": 239.99,
};

let orderBilling = "annual";
const orderCustomizer = mountOrderCustomizer(document.getElementById("order-custom"));

function hoursLabel(hours) {
  return Number(hours) === 20 ? "20 (max)" : String(hours);
}

function syncZeroDownOptions() {
  if (!orderForm) return;
  const zero = orderForm.elements.payment_option?.value === "zero";
  const tier = orderForm.elements.website_package;
  const plan = orderForm.elements.monthly_plan;
  [...tier.options].forEach((option) => {
    if (!option.value) return;
    option.hidden = zero && option.value === "custom";
    option.disabled = zero && option.value === "custom";
  });
  [...plan.options].forEach((option) => {
    if (!option.value) return;
    const allowed = !zero || option.value === "standard" || option.value === "premium";
    option.hidden = !allowed;
    option.disabled = !allowed;
  });
  if (zero && tier.value === "custom") tier.value = "basic";
  if (zero && plan.value && plan.value !== "standard" && plan.value !== "premium") plan.value = "standard";
  if (zero && !tier.value) tier.value = "basic";
  if (zero && !plan.value) plan.value = "standard";
  document.getElementById("order-zero-note").hidden = !zero;
  document.getElementById("order-bill").hidden = zero;
  document.getElementById("order-hours-wrap").hidden = zero || plan.value !== "premium-plus";
}

function discounted(value, percent) {
  return percent ? value * (1 - percent / 100) : value;
}

function paintOrderPriceLabels(bill, hours) {
  const annual = bill === "annual";
  const planNames = {
    basic: "Basic",
    standard: "Standard",
    premium: "Premium (Recommended)",
    "premium-plus": "Premium+",
  };
  orderForm?.querySelectorAll("#order-plan option[data-monthly]").forEach((option) => {
    const monthly = option.value === "premium-plus" ? planMonthly("premium-plus", hours) : Number(option.dataset.monthly);
    const prefix = option.value === "premium-plus" && hours === 5 ? "from " : "";
    option.textContent = annual
      ? `${planNames[option.value]} — ${prefix}${money(monthlyEquivalent(monthly))} / month · ${money(annualTotal(monthly))} / year`
      : `${planNames[option.value]} — ${prefix}${money(monthly)} / month`;
  });
  const aiLabel = document.getElementById("order-ai-label");
  if (aiLabel) {
    aiLabel.textContent = annual
      ? "Standalone AI Chat Assistant — $40.83 / month · $490 / year"
      : "Standalone AI Chat Assistant — $49/mo";
  }
}

function updateOrderTotals() {
  if (!orderForm) return;
  syncZeroDownOptions();
  const pay = orderForm.elements.payment_option?.value || "once";
  const tier = orderForm.elements.website_package?.value || "";
  const plan = orderForm.elements.monthly_plan?.value || "";
  const hours = Number(orderForm.elements.premium_hours?.value || 5);
  const hoursOut = document.getElementById("order-hours-out");
  if (hoursOut) hoursOut.textContent = hoursLabel(hours);
  const zero = pay === "zero";
  const bill = zero ? "monthly" : orderBilling;
  document.getElementById("order-billing").value = bill;
  document.querySelectorAll("[data-order-bill]").forEach((button) => {
    button.classList.toggle("is-on", button.dataset.orderBill === bill);
  });
  paintOrderPriceLabels(bill, hours);

  const addons = [...orderForm.querySelectorAll('input[name="addons"]:checked')].map((box) => box.value);
  const oneTime = (addons.includes("local-seo") ? 249 : 0) + (addons.includes("branded-email") ? 129 : 0);
  const ai = addons.includes("ai-chat") ? 49 : 0;
  let due = oneTime;
  let recurring = ai;
  let quoted = false;

  if (zero) {
    recurring += ZERO_DOWN[`${tier}-${plan}`] || 119.99;
  } else {
    if (tier === "basic") due += 499.99;
    else if (tier === "storefront") due += 999.99;
    else if (tier === "custom") quoted = true;
    recurring += planMonthly(plan, hours);
  }

  const referral = getReferralState();
  const percent = referral.discountPercent || 0;
  const period = bill === "annual" ? 10 : 1;
  const months = bill === "annual" ? 10 : 12;
  const dueNow = discounted(due, percent);
  const recurringCost = discounted(recurring * period, percent);
  const year = discounted(due + recurring * months, percent);

  const dueText = quoted ? (dueNow ? `Quote + ${money(dueNow)}` : "Quote") : money(dueNow);
  const yearText = quoted ? "Quote" : money(year);
  document.getElementById("order-due").textContent = dueText;
  document.getElementById("order-recurring-label").textContent = bill === "annual" ? "Annual Cost" : "Monthly Cost";
  document.getElementById("order-recurring").textContent = money(recurringCost);
  document.getElementById("order-year").textContent = yearText;
  document.getElementById("order-discount-row").hidden = !percent;
  document.getElementById("order-due-field").value = dueText;
  document.getElementById("order-recurring-field").value = money(recurringCost);
  document.getElementById("order-year-field").value = yearText;
  document.getElementById("order-discount-field").value = percent ? "5% off sitewide" : "";
  const style = orderCustomizer?.read();
  if (style) document.getElementById("order-custom-field").value = styleSummary(style);
  paintCheckoutNotes();
}

["payment_option", "website_package", "monthly_plan", "premium_hours"].forEach((name) => {
  orderForm?.elements[name]?.addEventListener("input", updateOrderTotals);
  orderForm?.elements[name]?.addEventListener("change", updateOrderTotals);
});
orderForm?.querySelectorAll('input[name="addons"]').forEach((box) => {
  box.addEventListener("change", updateOrderTotals);
});
document.querySelectorAll("[data-order-bill]").forEach((button) => {
  button.addEventListener("click", () => {
    orderBilling = button.dataset.orderBill;
    updateOrderTotals();
  });
});
document.getElementById("order-custom")?.addEventListener("input", updateOrderTotals);
document.getElementById("order-custom")?.addEventListener("change", updateOrderTotals);
window.addEventListener("lr-referral-change", updateOrderTotals);

function paintPlanPricesAndOrder() {
  paintPlanPrices();
  updateOrderTotals();
}

document.querySelectorAll("#care [data-bill]").forEach((button) => {
  button.addEventListener("click", () => {
    billing = button.dataset.bill;
    paintPlanPrices();
  });
});

paintPlanPrices();
updateOrderTotals();

const incomingStyle = styleFromSearch() || readStyle();
if (incomingStyle) {
  saveStyle(incomingStyle);
  orderCustomizer?.write(incomingStyle);
  const custom = document.getElementById("order-custom");
  if (custom) custom.open = true;
  if (location.hash === "#order" || styleFromSearch()) {
    if (location.hash !== "#order") history.replaceState(null, "", `${location.pathname}${location.search}#order`);
    openContactFold("order", true);
  }
  updateOrderTotals();
}

prepareForm(checkupForm, "New Free Site Checkup Request — Life Root");

function validateCheckup() {
  let ok = true;
  ["website", "name", "email"].forEach((name) => setError(checkupForm, name, ""));
  document.getElementById("checkup-error").textContent = "";
  const required = [
    ["website", "Please enter your current website."],
    ["name", "Please enter your name."],
    ["email", "Please enter your email."],
  ];
  for (const [name, message] of required) {
    if (!String(checkupForm.elements[name].value || "").trim()) {
      setError(checkupForm, name, message);
      ok = false;
    }
  }
  const siteValue = String(checkupForm.elements.website.value || "").trim();
  if (siteValue && !/^(https?:\/\/)?[^\s]+\.[^\s]+$/i.test(siteValue)) {
    setError(checkupForm, "website", "Enter a website like https://yoursite.com.");
    ok = false;
  }
  ok = checkEmail(checkupForm, ok);
  if (!ok) checkupForm.querySelector("[aria-invalid='true']")?.focus();
  return ok;
}

if (checkupForm) {
  submitForm(
    checkupForm,
    validateCheckup,
    "New Free Site Checkup Request — Life Root",
    document.getElementById("checkup-success"),
    document.getElementById("checkup-error"),
    (payload) => [
      `Website: ${payload.get("website")}`,
      `Name: ${payload.get("name")}`,
      `Email: ${payload.get("email")}`,
      "",
      String(payload.get("notes") || ""),
    ],
    "We have your website link. We'll review it and send back a free draft. Nothing is charged from this form.",
    { draft: true, formType: "checkup" },
  );
}

window.addEventListener("lr-auth-change", paintDraftAccess);
paintDraftAccess();

