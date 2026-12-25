const API = "https://myliferoot-referrals.myliferoot.workers.dev";
const TOKEN_KEY = "lr-referral-token";
const CODE_KEY = "lr-referral-code";
const GATE_COPY = "Sign in with your email and a 6-digit verification code to request your free draft (limit 1 free draft per user).";

const state = {
  token: "",
  user: null,
  code: "",
  discountPercent: 0,
  referrerName: "",
};

let started = false;
const authPanels = [];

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

function normalizeUser(data) {
  if (!data) return null;
  if (data.user && typeof data.user === "object") return data.user;
  if (data.email) return data;
  return null;
}

function notifyAuth() {
  window.dispatchEvent(new CustomEvent("lr-auth-change", { detail: getAuthState() }));
}

function setSession(token, user) {
  state.token = token || "";
  state.user = user || null;
  writeToken(state.token);
  paintButton();
  paintModal();
  paintAuthPanels();
  notifyAuth();
}

function authPanelMarkup(id) {
  return `
    <div class="lr-code-auth" data-auth-panel="${id}">
      <div class="lr-auth-form lr-code-step" data-auth-step="email">
        <label>Name <input name="auth_name" autocomplete="name" placeholder="Optional"></label>
        <label>Email <input name="auth_email" type="email" required autocomplete="email" inputmode="email"></label>
        <p class="lrx-error" data-auth-error role="alert"></p>
        <button class="btn" type="button" data-auth-send>Send Verification Code</button>
      </div>
      <div class="lr-auth-form lr-code-step" data-auth-step="code" hidden>
        <p class="fine" data-auth-sent></p>
        <label>6-Digit Code <input name="auth_code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required></label>
        <p class="lrx-error" data-auth-error role="alert"></p>
        <button class="btn" type="button" data-auth-verify>Verify &amp; Sign In</button>
        <div class="lr-code-actions">
          <button class="btn secondary" type="button" data-auth-resend>Resend code</button>
          <button class="btn secondary" type="button" data-auth-reset>Use a different email</button>
        </div>
      </div>
    </div>`;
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
        <p class="fine">Enter your email and we'll send a 6-digit verification code. No password needed.</p>
        ${authPanelMarkup("modal")}
      </div>
      <div class="lr-dash-view" hidden>
        <p class="fine">Signed in as <strong id="lr-dash-email"></strong></p>
        <p id="lr-dash-draft" class="fine"></p>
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

function mountDraftGates() {
  document.querySelectorAll("[data-draft-gate]").forEach((gate) => {
    if (gate.dataset.ready) return;
    gate.dataset.ready = "1";
    const id = gate.dataset.draftGate;
    gate.innerHTML = `
      <p class="draft-gate-copy">${GATE_COPY}</p>
      ${authPanelMarkup(id)}
      <p class="fine">You can also use Sign In at the top right. Both use the same signed-in session.</p>`;
  });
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
    title.textContent = "Your Account";
    document.getElementById("lr-dash-email").textContent = state.user.email || "";
    const draft = document.getElementById("lr-dash-draft");
    draft.textContent = state.user.draftSubmitted ? "Free draft already used" : "1 free draft available";
    document.getElementById("lr-dash-code").textContent = state.user.referralCode || state.user.code || "";
    document.getElementById("lr-dash-url").value = state.user.referralUrl || referralUrl(state.user.referralCode || state.user.code || "");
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

function paintAuthPanels() {
  const signedIn = Boolean(state.user?.emailVerified);
  document.querySelectorAll("[data-draft-gate]").forEach((gate) => {
    gate.hidden = signedIn;
  });
  authPanels.forEach((panel) => {
    if (signedIn && panel.id !== "modal") panel.root.hidden = true;
  });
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

function panelError(panel, message) {
  panel.root.querySelectorAll("[data-auth-error]").forEach((node) => {
    node.textContent = "";
  });
  const visible = panel.root.querySelector("[data-auth-step]:not([hidden]) [data-auth-error]");
  if (visible) visible.textContent = message || "";
}

function showAuthStep(panel, step) {
  panel.step = step;
  panel.root.querySelectorAll("[data-auth-step]").forEach((form) => {
    form.hidden = form.dataset.authStep !== step;
  });
  panelError(panel, "");
  const focus = panel.root.querySelector(`[data-auth-step="${step}"] input`);
  focus?.focus();
}

function readPanelEmail(panel) {
  return String(panel.emailForm.querySelector('[name="auth_email"]')?.value || "").trim();
}

function readPanelName(panel) {
  return String(panel.emailForm.querySelector('[name="auth_name"]')?.value || "").trim();
}

async function sendVerificationCode(panel) {
  const email = readPanelEmail(panel);
  const name = readPanelName(panel);
  if (!email) {
    panelError(panel, "Please enter a valid email address");
    return false;
  }
  const button = panel.emailForm.querySelector("[data-auth-send]");
  if (button) button.disabled = true;
  try {
    const { response, data } = await api("/api/auth/send-code", {
      method: "POST",
      body: JSON.stringify(name ? { email, name } : { email }),
    });
    if (response.status === 429) {
      const wait = data.retryAfterSeconds ? ` Try again in ${data.retryAfterSeconds} seconds.` : "";
      throw new Error((data.error || "Please wait before requesting another code.") + wait);
    }
    if (!response.ok || !data.ok) throw new Error(data.error || "Could not send the verification code.");
    panel.pendingEmail = email;
    panel.pendingName = name;
    panel.codeForm.querySelector("[data-auth-sent]").textContent = `We sent a 6-digit code to ${email}.`;
    showAuthStep(panel, "code");
    return true;
  } catch (err) {
    panelError(panel, err.message || "Could not send the verification code.");
    return false;
  } finally {
    if (button) button.disabled = false;
  }
}

async function verifyVerificationCode(panel) {
  const email = panel.pendingEmail || readPanelEmail(panel);
  const name = panel.pendingName || readPanelName(panel);
  const code = String(panel.codeForm.querySelector('[name="auth_code"]')?.value || "").replace(/\D/g, "");
  if (code.length !== 6) {
    panelError(panel, "Enter the 6-digit code from your email.");
    return;
  }
  const button = panel.codeForm.querySelector("[data-auth-verify]");
  if (button) button.disabled = true;
  try {
    const body = name ? { email, code, name } : { email, code };
    const { response, data } = await api("/api/auth/verify-code", {
      method: "POST",
      body: JSON.stringify(body),
    });
    const user = normalizeUser(data);
    if (!response.ok || !data.token || !user) throw new Error(data.error || "Could not verify that code.");
    setSession(data.token, user);
    panel.codeForm.querySelector('[name="auth_code"]').value = "";
    showAuthStep(panel, "email");
  } catch (err) {
    panelError(panel, err.message || "Could not verify that code.");
  } finally {
    if (button) button.disabled = false;
  }
}

function bindAuthPanel(root, id) {
  if (!root || root.dataset.bound) return;
  root.dataset.bound = "1";
  const panel = {
    id,
    root,
    step: "email",
    pendingEmail: "",
    pendingName: "",
    emailForm: root.querySelector('[data-auth-step="email"]'),
    codeForm: root.querySelector('[data-auth-step="code"]'),
  };
  authPanels.push(panel);
  panel.emailForm.querySelector("[data-auth-send]")?.addEventListener("click", async () => {
    await sendVerificationCode(panel);
  });
  panel.codeForm.querySelector("[data-auth-verify]")?.addEventListener("click", async () => {
    await verifyVerificationCode(panel);
  });
  panel.emailForm.querySelector('[name="auth_email"]')?.addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      await sendVerificationCode(panel);
    }
  });
  const codeInput = panel.codeForm.querySelector('[name="auth_code"]');
  codeInput?.addEventListener("input", () => {
    codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 6);
  });
  codeInput?.addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      await verifyVerificationCode(panel);
    }
  });
  panel.root.querySelector("[data-auth-resend]")?.addEventListener("click", async () => {
    panel.emailForm.querySelector('[name="auth_email"]').value = panel.pendingEmail;
    panel.emailForm.querySelector('[name="auth_name"]').value = panel.pendingName;
    showAuthStep(panel, "email");
    await sendVerificationCode(panel);
  });
  panel.root.querySelector("[data-auth-reset]")?.addEventListener("click", () => {
    panel.pendingEmail = "";
    panel.pendingName = "";
    if (codeInput) codeInput.value = "";
    showAuthStep(panel, "email");
  });
}

async function refreshMe() {
  state.token = readToken();
  if (!state.token) {
    state.user = null;
    paintButton();
    paintModal();
    paintAuthPanels();
    notifyAuth();
    return;
  }
  try {
    const { response, data } = await api("/api/me");
    const user = normalizeUser(data);
    if (!response.ok || !user) throw new Error("signed out");
    state.user = user;
  } catch {
    state.token = "";
    state.user = null;
    writeToken("");
  }
  paintButton();
  paintModal();
  paintAuthPanels();
  notifyAuth();
}

export function getAuthState() {
  return {
    token: state.token,
    user: state.user,
    signedIn: Boolean(state.user),
    emailVerified: Boolean(state.user?.emailVerified),
    draftSubmitted: Boolean(state.user?.draftSubmitted),
  };
}

export function markDraftSubmitted(draftSubmittedAt) {
  if (!state.user) return;
  state.user = {
    ...state.user,
    draftSubmitted: true,
    draftSubmittedAt: draftSubmittedAt || state.user.draftSubmittedAt || new Date().toISOString(),
  };
  paintModal();
  notifyAuth();
}

export function markNeedsVerification() {
  if (!state.user) return;
  state.user = { ...state.user, emailVerified: false };
  paintModal();
  paintAuthPanels();
  notifyAuth();
}

export async function submitDraftRequest(payload) {
  return api("/api/draft/submit", {
    method: "POST",
    body: JSON.stringify(payload),
  });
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
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  bindAuthPanel(modal.querySelector('[data-auth-panel="modal"]'), "modal");
  document.querySelectorAll("[data-draft-gate]").forEach((gate) => {
    bindAuthPanel(gate.querySelector("[data-auth-panel]"), gate.dataset.draftGate);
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
    setSession("", null);
  });

  document.getElementById("lr-apply-referral")?.addEventListener("click", async () => {
    const input = document.querySelector('#draft-form [name="referral_code"]');
    const status = document.getElementById("referral-status");
    const result = await applyReferral(input?.value || "");
    if (status) status.textContent = result.valid ? "Referral code applied — 5% off sitewide!" : "That referral code was not found.";
  });
}

export async function initReferrals() {
  if (started) return;
  started = true;
  ensureUi();
  mountDraftGates();
  bindUi();
  await refreshMe();
  const params = new URLSearchParams(location.search);
  const incoming = params.get("ref") || readSavedCode();
  if (incoming) await applyReferral(incoming);
  else paintBanner();
}

if (document.querySelector("[data-account-btn], [data-open-referral], #draft-form, [data-draft-gate]")) {
  initReferrals();
}
