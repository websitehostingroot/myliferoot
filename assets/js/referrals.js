const API = "https://myliferoot-referrals.myliferoot.workers.dev";
const TOKEN_KEY = "lr-referral-token";
const CODE_KEY = "lr-referral-code";

const state = {
  token: "",
  user: null,
  code: "",
  discountPercent: 0,
  referrerName: "",
};

function readToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
}

function writeToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
}

function readSavedCode() {
  try { return localStorage.getItem(CODE_KEY) || ""; } catch { return ""; }
}

function writeSavedCode(code) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code);
    else localStorage.removeItem(CODE_KEY);
  } catch (e) {}
}

async function api(path, options = {}) {
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  if (options.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function firstName(user) {
  const name = String(user?.name || "").trim();
  return name ? name.split(/\s+/)[0] : "Account";
}

function referralUrl(code) {
  return `https://myliferoot.com/?ref=${encodeURIComponent(code)}`;
}

function ensureUi() {
  if (document.getElementById("lr-auth-modal")) return;

  const banner = document.createElement("div");
  banner.id = "lr-ref-banner";
  banner.className = "lr-ref-banner";
  banner.hidden = true;
  banner.setAttribute("role", "status");
  banner.textContent = "Referral code applied — 5% off sitewide!";

  const modal = document.createElement("div");
  modal.id = "lr-auth-modal";
  modal.className = "lr-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="lr-modal-backdrop" data-close-modal></div>
    <div class="lr-modal-card" role="dialog" aria-modal="true" aria-labelledby="lr-auth-title">
      <div class="lr-modal-head">
        <h2 id="lr-auth-title">Sign In</h2>
        <button type="button" class="lr-modal-close" data-close-modal aria-label="Close">×</button>
      </div>
      <div class="lr-auth-view">
        <p class="fine">Not needed to place an order — only needed to create and track your referral link.</p>
        <div class="lr-tabs" role="tablist" aria-label="Account">
          <button type="button" class="is-on" role="tab" aria-selected="true" data-tab="login">Sign In</button>
          <button type="button" role="tab" aria-selected="false" data-tab="signup">Create Account</button>
        </div>
        <form id="lr-login-form" class="lr-auth-form">
          <label>Email <input name="email" type="email" required autocomplete="email"></label>
          <label>Password <input name="password" type="password" required autocomplete="current-password"></label>
          <p class="lrx-error" id="lr-login-error" role="alert"></p>
          <button class="btn" type="submit">Sign In</button>
        </form>
        <form id="lr-signup-form" class="lr-auth-form" hidden>
          <label>Name <input name="name" required autocomplete="name"></label>
          <label>Email <input name="email" type="email" required autocomplete="email"></label>
          <label>Password <input name="password" type="password" required autocomplete="new-password" minlength="8"></label>
          <p class="lrx-error" id="lr-signup-error" role="alert"></p>
          <button class="btn" type="submit">Create Account</button>
        </form>
      </div>
      <div class="lr-dash-view" hidden>
        <p class="fine">Share this link. Anyone who uses it gets 5% off sitewide, and no account is needed.</p>
        <p><strong>Referral Code</strong><br><span id="lr-dash-code"></span></p>
        <label>Referral Link
          <input id="lr-dash-url" type="text" readonly>
        </label>
        <button type="button" class="btn" id="lr-copy-link">Copy Link</button>
        <p id="lr-copy-status" class="fine" hidden>Link copied.</p>
        <p><strong>Referrals:</strong> <span id="lr-dash-count">0</span></p>
        <ul id="lr-dash-list" class="lr-dash-list"></ul>
        <button type="button" class="btn secondary" id="lr-sign-out">Sign Out</button>
      </div>
    </div>`;

  const header = document.querySelector(".home-header");
  if (header) header.after(banner);
  else document.body.prepend(banner);
  document.body.append(modal);
}

function paintButton() {
  document.querySelectorAll("[data-account-btn]").forEach((button) => {
    button.textContent = state.user ? firstName(state.user) : "Sign In";
  });
}

function paintBanner() {
  const banner = document.getElementById("lr-ref-banner");
  if (!banner) return;
  banner.hidden = !state.code;
}

function paintModal() {
  const modal = document.getElementById("lr-auth-modal");
  if (!modal) return;
  const auth = modal.querySelector(".lr-auth-view");
  const dash = modal.querySelector(".lr-dash-view");
  const title = document.getElementById("lr-auth-title");
  if (state.user) {
    auth.hidden = true;
    dash.hidden = false;
    title.textContent = "Referral Dashboard";
    document.getElementById("lr-dash-code").textContent = state.user.code || "";
    document.getElementById("lr-dash-url").value = state.user.referralUrl || referralUrl(state.user.code || "");
    document.getElementById("lr-dash-count").textContent = String(state.user.referralCount ?? (state.user.referrals || []).length ?? 0);
    const list = document.getElementById("lr-dash-list");
    const referrals = Array.isArray(state.user.referrals) ? state.user.referrals : [];
    list.replaceChildren(...referrals.map((item) => {
      const li = document.createElement("li");
      li.textContent = item.name || item.email || item.customerName || item.customerEmail || "Referral";
      return li;
    }));
  } else {
    auth.hidden = false;
    dash.hidden = true;
    title.textContent = "Sign In";
  }
}

function openModal() {
  ensureUi();
  paintModal();
  const modal = document.getElementById("lr-auth-modal");
  modal.hidden = false;
  document.body.classList.add("lr-modal-open");
  modal.querySelector("input, button")?.focus();
}

function closeModal() {
  const modal = document.getElementById("lr-auth-modal");
  if (!modal) return;
  modal.hidden = true;
  document.body.classList.remove("lr-modal-open");
}

function setTab(name) {
  const modal = document.getElementById("lr-auth-modal");
  modal.querySelectorAll("[data-tab]").forEach((tab) => {
    const on = tab.dataset.tab === name;
    tab.classList.toggle("is-on", on);
    tab.setAttribute("aria-selected", on ? "true" : "false");
  });
  document.getElementById("lr-login-form").hidden = name !== "login";
  document.getElementById("lr-signup-form").hidden = name !== "signup";
  document.getElementById("lr-auth-title").textContent = name === "signup" ? "Create Account" : "Sign In";
}

async function refreshMe() {
  state.token = readToken();
  if (!state.token) {
    state.user = null;
    paintButton();
    return;
  }
  try {
    const { response, data } = await api("/api/me");
    if (!response.ok || !data.user) throw new Error("signed out");
    state.user = data.user;
  } catch {
    state.token = "";
    state.user = null;
    writeToken("");
  }
  paintButton();
}

export async function validateReferral(code) {
  const clean = String(code || "").trim();
  if (!clean) return { valid: false };
  const { response, data } = await api(`/api/referral/${encodeURIComponent(clean)}`);
  if (!response.ok || !data.valid) return { valid: false };
  return data;
}

export async function applyReferral(code, { persist = true } = {}) {
  const result = await validateReferral(code);
  if (!result.valid) {
    state.code = "";
    state.discountPercent = 0;
    state.referrerName = "";
    if (persist) writeSavedCode("");
    paintBanner();
    window.dispatchEvent(new CustomEvent("lr-referral-change", { detail: getReferralState() }));
    return result;
  }
  state.code = result.code || String(code).trim();
  state.discountPercent = Number(result.discountPercent) || 5;
  state.referrerName = result.referrerName || "";
  if (persist) writeSavedCode(state.code);
  paintBanner();
  const input = document.querySelector('#draft-form [name="referral_code"]');
  if (input) input.value = state.code;
  window.dispatchEvent(new CustomEvent("lr-referral-change", { detail: getReferralState() }));
  return result;
}

export function getReferralState() {
  return {
    code: state.code,
    discountPercent: state.discountPercent,
    referrerName: state.referrerName,
  };
}

export async function recordReferralUse({ code, customerEmail, customerName, orderSummary }) {
  if (!code) return;
  try {
    await api("/api/referral/use", {
      method: "POST",
      body: JSON.stringify({ code, customerEmail, customerName, orderSummary }),
    });
  } catch (e) {}
}

function bindUi() {
  document.querySelectorAll("[data-account-btn]").forEach((button) => {
    button.addEventListener("click", openModal);
  });
  document.querySelectorAll("[data-open-referral]").forEach((button) => {
    button.addEventListener("click", openModal);
  });

  const modal = document.getElementById("lr-auth-modal");
  modal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-modal]")) closeModal();
    const tab = event.target.closest("[data-tab]");
    if (tab) setTab(tab.dataset.tab);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  document.getElementById("lr-login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const error = document.getElementById("lr-login-error");
    error.textContent = "";
    try {
      const { response, data } = await api("/api/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.email.value.trim(),
          password: form.password.value,
        }),
      });
      if (!response.ok || !data.token) throw new Error(data.error || "Could not sign in.");
      state.token = data.token;
      state.user = data.user;
      writeToken(data.token);
      paintButton();
      paintModal();
    } catch (err) {
      error.textContent = err.message || "Could not sign in.";
    }
  });

  document.getElementById("lr-signup-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const error = document.getElementById("lr-signup-error");
    error.textContent = "";
    try {
      const { response, data } = await api("/api/signup", {
        method: "POST",
        body: JSON.stringify({
          email: form.email.value.trim(),
          password: form.password.value,
          name: form.name.value.trim(),
        }),
      });
      if (!response.ok || !data.token) throw new Error(data.error || "Could not create the account.");
      state.token = data.token;
      state.user = data.user;
      writeToken(data.token);
      paintButton();
      paintModal();
    } catch (err) {
      error.textContent = err.message || "Could not create the account.";
    }
  });

  document.getElementById("lr-copy-link").addEventListener("click", async () => {
    const value = document.getElementById("lr-dash-url").value;
    try {
      await navigator.clipboard.writeText(value);
      const status = document.getElementById("lr-copy-status");
      status.hidden = false;
    } catch {
      document.getElementById("lr-dash-url").select();
    }
  });

  document.getElementById("lr-sign-out").addEventListener("click", () => {
    state.token = "";
    state.user = null;
    writeToken("");
    paintButton();
    paintModal();
  });

  document.getElementById("lr-apply-referral")?.addEventListener("click", async () => {
    const input = document.querySelector('#draft-form [name="referral_code"]');
    const status = document.getElementById("referral-status");
    const result = await applyReferral(input?.value || "");
    if (status) status.textContent = result.valid ? "Referral code applied — 5% off sitewide!" : "That referral code was not found.";
  });
}

export async function initReferrals() {
  ensureUi();
  bindUi();
  await refreshMe();
  const params = new URLSearchParams(location.search);
  const incoming = params.get("ref") || readSavedCode();
  if (incoming) await applyReferral(incoming);
  else paintBanner();
}

if (document.querySelector("[data-account-btn], [data-open-referral], #draft-form")) {
  initReferrals();
}
