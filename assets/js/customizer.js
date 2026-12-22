export const STYLE_KEY = "lr-style";

export const TITLE_FONTS = [
  "Playfair Display",
  "Fraunces",
  "Plus Jakarta Sans",
  "Montserrat",
  "Oswald",
  "DM Serif Display",
  "Outfit",
  "Lora",
];

export const TEXT_FONTS = [
  "Inter",
  "DM Sans",
  "Plus Jakarta Sans",
  "Source Sans 3",
  "Lato",
  "Open Sans",
  "Nunito",
  "Merriweather",
];

const BUTTONS = {
  sharp: "0px",
  slight: "6px",
  rounded: "12px",
  pill: "999px",
};

const CARDS = {
  sharp: "0px",
  soft: "8px",
  rounded: "18px",
};

const defaults = {
  titleFont: "default",
  textFont: "default",
  primary: "",
  secondary: "",
  tertiaryOn: false,
  tertiary: "",
  quaternaryOn: false,
  quaternary: "",
  buttonShape: "rounded",
  cardCorners: "soft",
  spacing: "balanced",
};

let baseline = null;

function hex(value, fallback) {
  const text = String(value || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(text) ? text.toUpperCase() : fallback;
}

export function defaultStyle() {
  const styles = getComputedStyle(document.documentElement);
  return {
    ...defaults,
    primary: hex(styles.getPropertyValue("--btn") || styles.getPropertyValue("--accent"), "#1F3A2E"),
    secondary: hex(styles.getPropertyValue("--accent") || styles.getPropertyValue("--brass"), "#A3B18A"),
    tertiary: hex(styles.getPropertyValue("--lr-tertiary"), "#C9683C"),
    quaternary: hex(styles.getPropertyValue("--line"), "#E4E0D6"),
  };
}

export function readStyle() {
  try {
    const data = JSON.parse(localStorage.getItem(STYLE_KEY) || "null");
    if (!data || typeof data !== "object") return null;
    return normalizeStyle(data);
  } catch {
    return null;
  }
}

export function saveStyle(style) {
  const next = normalizeStyle(style);
  try { localStorage.setItem(STYLE_KEY, JSON.stringify(next)); } catch (e) {}
  return next;
}

export function clearStyle() {
  try { localStorage.removeItem(STYLE_KEY); } catch (e) {}
}

export function normalizeStyle(input) {
  const base = defaultStyle();
  const data = input && typeof input === "object" ? input : {};
  return {
    titleFont: data.titleFont === "default" || TITLE_FONTS.includes(data.titleFont) ? data.titleFont : "default",
    textFont: data.textFont === "default" || TEXT_FONTS.includes(data.textFont) ? data.textFont : "default",
    primary: hex(data.primary, base.primary),
    secondary: hex(data.secondary, base.secondary),
    tertiaryOn: Boolean(data.tertiaryOn),
    tertiary: hex(data.tertiary, base.tertiary),
    quaternaryOn: Boolean(data.quaternaryOn),
    quaternary: hex(data.quaternary, base.quaternary),
    buttonShape: BUTTONS[data.buttonShape] ? data.buttonShape : "rounded",
    cardCorners: CARDS[data.cardCorners] ? data.cardCorners : "soft",
    spacing: ["compact", "balanced", "airy"].includes(data.spacing) ? data.spacing : "balanced",
  };
}

export function styleFromSearch(search = location.search) {
  const params = new URLSearchParams(search);
  if (![...params.keys()].some((key) => key.startsWith("style") || ["titleFont", "textFont", "primary", "secondary", "buttonShape"].includes(key))) {
    return null;
  }
  return normalizeStyle({
    titleFont: params.get("titleFont") || "default",
    textFont: params.get("textFont") || "default",
    primary: params.get("primary"),
    secondary: params.get("secondary"),
    tertiaryOn: params.get("tertiaryOn") === "1",
    tertiary: params.get("tertiary"),
    quaternaryOn: params.get("quaternaryOn") === "1",
    quaternary: params.get("quaternary"),
    buttonShape: params.get("buttonShape") || "rounded",
    cardCorners: params.get("cardCorners") || "soft",
    spacing: params.get("spacing") || "balanced",
  });
}

function loadFont(name) {
  if (!name || name === "default") return;
  const id = `lr-font-${name.replace(/\s+/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${name.replace(/ /g, "+")}:wght@400;500;600;700&display=swap`;
  document.head.append(link);
}

function captureBaseline() {
  if (baseline) return baseline;
  const styles = getComputedStyle(document.documentElement);
  baseline = {
    serif: styles.getPropertyValue("--serif").trim(),
    sans: styles.getPropertyValue("--sans").trim(),
    accent: styles.getPropertyValue("--accent").trim(),
    btn: styles.getPropertyValue("--btn").trim(),
    btnHover: styles.getPropertyValue("--btn-hover").trim(),
    radius: styles.getPropertyValue("--radius").trim(),
  };
  return baseline;
}

export function applyStyle(style, { preview = true } = {}) {
  const root = document.documentElement;
  const base = captureBaseline();
  if (!style) {
    root.classList.remove("lr-custom");
    root.removeAttribute("data-lr-space");
    ["--serif", "--sans", "--accent", "--btn", "--btn-hover", "--radius", "--lr-primary", "--lr-secondary", "--lr-tertiary", "--lr-quaternary", "--lr-btn-radius", "--lr-card-radius"].forEach((key) => {
      root.style.removeProperty(key);
    });
    return;
  }
  const next = normalizeStyle(style);
  loadFont(next.titleFont);
  loadFont(next.textFont);
  root.classList.toggle("lr-custom", preview);
  root.dataset.lrSpace = next.spacing;
  root.style.setProperty("--serif", next.titleFont === "default" ? base.serif : `"${next.titleFont}", ${base.serif || "Georgia, serif"}`);
  root.style.setProperty("--sans", next.textFont === "default" ? base.sans : `"${next.textFont}", ${base.sans || "sans-serif"}`);
  root.style.setProperty("--accent", next.primary);
  root.style.setProperty("--btn", next.primary);
  root.style.setProperty("--btn-hover", next.primary);
  root.style.setProperty("--lr-primary", next.primary);
  root.style.setProperty("--lr-secondary", next.secondary);
  if (next.tertiaryOn) root.style.setProperty("--lr-tertiary", next.tertiary);
  else root.style.removeProperty("--lr-tertiary");
  if (next.quaternaryOn) root.style.setProperty("--lr-quaternary", next.quaternary);
  else root.style.removeProperty("--lr-quaternary");
  root.style.setProperty("--lr-btn-radius", BUTTONS[next.buttonShape]);
  root.style.setProperty("--lr-card-radius", CARDS[next.cardCorners]);
  root.style.setProperty("--radius", CARDS[next.cardCorners]);
}

export function styleSummary(style) {
  if (!style) return "";
  const next = normalizeStyle(style);
  const colors = [
    `Primary ${next.primary}`,
    `Secondary ${next.secondary}`,
    next.tertiaryOn ? `Tertiary ${next.tertiary}` : "",
    next.quaternaryOn ? `Quaternary ${next.quaternary}` : "",
  ].filter(Boolean);
  return [
    `Title Font: ${next.titleFont === "default" ? "Template Default" : next.titleFont}`,
    `Document Text Font: ${next.textFont === "default" ? "Template Default" : next.textFont}`,
    colors.join(", "),
    `Button Shape: ${next.buttonShape}`,
    `Card Corners: ${next.cardCorners}`,
    `Spacing Feel: ${next.spacing}`,
  ].join(" · ");
}

function fontFamily(name, fallback) {
  return name === "default" ? fallback : `"${name}", ${fallback}`;
}

function fontPicker(name, list, fallback) {
  const choices = ["default", ...list];
  return `
    <div class="lr-font-pick" data-font-pick="${name}">
      <input type="hidden" data-style="${name}" value="default">
      <button type="button" class="lr-font-current" aria-haspopup="listbox" aria-expanded="false">Template Default</button>
      <div class="lr-font-list" role="listbox" hidden>
        ${choices.map((font) => {
          const label = font === "default" ? "Template Default" : font;
          return `<button type="button" role="option" data-font="${font}" style='font-family:${fontFamily(font, fallback)}'>${label}</button>`;
        }).join("")}
      </div>
    </div>`;
}

function shapeButtons(name, choices) {
  return `
    <div class="lr-shape-row" data-shape-pick="${name}" role="group">
      <input type="hidden" data-style="${name}" value="${choices[0].value}">
      ${choices.map((choice) => `
        <button type="button" class="lr-shape-btn" data-choice="${choice.value}" aria-pressed="false">
          <span class="lr-shape lr-shape-${choice.value}" aria-hidden="true"></span>
          <span>${choice.label}</span>
        </button>`).join("")}
    </div>`;
}

export function preloadCustomizerFonts() {
  [...TITLE_FONTS, ...TEXT_FONTS].forEach((name) => loadFont(name));
}

export function customizerMarkup(prefix = "custom") {
  return `
    <div class="lr-custom-grid">
      <div class="lr-choice-field">Title Font
        ${fontPicker("titleFont", TITLE_FONTS, "Georgia, serif")}
      </div>
      <div class="lr-choice-field">Document Text Font
        ${fontPicker("textFont", TEXT_FONTS, "sans-serif")}
      </div>
      <div class="lr-color-row">Primary
        <div class="lr-color-line">
          <input type="color" data-style="primary" aria-label="Primary Color">
          <input type="text" data-hex="primary" maxlength="7" spellcheck="false" aria-label="Primary Hex">
          <output data-readout="primary"></output>
        </div>
      </div>
      <div class="lr-color-row">Secondary
        <div class="lr-color-line">
          <input type="color" data-style="secondary" aria-label="Secondary Color">
          <input type="text" data-hex="secondary" maxlength="7" spellcheck="false" aria-label="Secondary Hex">
          <output data-readout="secondary"></output>
        </div>
      </div>
      <label class="lr-toggle"><input type="checkbox" data-style="tertiaryOn"> Tertiary Color</label>
      <div class="lr-color-row" data-optional="tertiary" hidden>Tertiary
        <div class="lr-color-line">
          <input type="color" data-style="tertiary" aria-label="Tertiary Color">
          <input type="text" data-hex="tertiary" maxlength="7" spellcheck="false" aria-label="Tertiary Hex">
          <output data-readout="tertiary"></output>
        </div>
      </div>
      <label class="lr-toggle"><input type="checkbox" data-style="quaternaryOn"> Quaternary Color</label>
      <div class="lr-color-row" data-optional="quaternary" hidden>Quaternary
        <div class="lr-color-line">
          <input type="color" data-style="quaternary" aria-label="Quaternary Color">
          <input type="text" data-hex="quaternary" maxlength="7" spellcheck="false" aria-label="Quaternary Hex">
          <output data-readout="quaternary"></output>
        </div>
      </div>
      <div class="lr-choice-field">Button Shapes
        ${shapeButtons("buttonShape", [
          { value: "sharp", label: "Sharp" },
          { value: "slight", label: "Slightly Rounded" },
          { value: "rounded", label: "Rounded" },
          { value: "pill", label: "Pill" },
        ])}
      </div>
      <div class="lr-choice-field">Card Corners
        ${shapeButtons("cardCorners", [
          { value: "sharp", label: "Sharp" },
          { value: "soft", label: "Soft" },
          { value: "rounded", label: "Rounded" },
        ])}
      </div>
      <label>Spacing Feel
        <select data-style="spacing">
          <option value="compact">Compact</option>
          <option value="balanced">Balanced</option>
          <option value="airy">Airy</option>
        </select>
      </label>
    </div>`;
}

export function readControls(root) {
  const value = (name) => root.querySelector(`[data-style="${name}"]`);
  return normalizeStyle({
    titleFont: value("titleFont")?.value,
    textFont: value("textFont")?.value,
    primary: value("primary")?.value,
    secondary: value("secondary")?.value,
    tertiaryOn: value("tertiaryOn")?.checked,
    tertiary: value("tertiary")?.value,
    quaternaryOn: value("quaternaryOn")?.checked,
    quaternary: value("quaternary")?.value,
    buttonShape: value("buttonShape")?.value,
    cardCorners: value("cardCorners")?.value,
    spacing: value("spacing")?.value,
  });
}

export function writeControls(root, style) {
  const next = normalizeStyle(style || defaultStyle());
  const set = (name, value) => {
    const el = root.querySelector(`[data-style="${name}"]`);
    if (!el) return;
    if (el.type === "checkbox") el.checked = Boolean(value);
    else el.value = value;
  };
  set("titleFont", next.titleFont);
  set("textFont", next.textFont);
  set("primary", next.primary);
  set("secondary", next.secondary);
  set("tertiaryOn", next.tertiaryOn);
  set("tertiary", next.tertiary);
  set("quaternaryOn", next.quaternaryOn);
  set("quaternary", next.quaternary);
  set("buttonShape", next.buttonShape);
  set("cardCorners", next.cardCorners);
  set("spacing", next.spacing);
  ["primary", "secondary", "tertiary", "quaternary"].forEach((name) => {
    const readout = root.querySelector(`[data-readout="${name}"]`);
    const hexField = root.querySelector(`[data-hex="${name}"]`);
    if (readout) readout.textContent = next[name];
    if (hexField) hexField.value = next[name];
  });
  const tertiary = root.querySelector('[data-optional="tertiary"]');
  const quaternary = root.querySelector('[data-optional="quaternary"]');
  if (tertiary) tertiary.hidden = !next.tertiaryOn;
  if (quaternary) quaternary.hidden = !next.quaternaryOn;
  root.querySelectorAll("[data-font-pick]").forEach((pick) => {
    const name = pick.dataset.fontPick;
    const value = next[name];
    const current = pick.querySelector(".lr-font-current");
    const label = value === "default" ? "Template Default" : value;
    if (current) {
      current.textContent = label;
      current.style.fontFamily = value === "default" ? "" : `"${value}", sans-serif`;
    }
    pick.querySelectorAll("[data-font]").forEach((button) => {
      button.setAttribute("aria-selected", button.dataset.font === value ? "true" : "false");
    });
  });
  root.querySelectorAll("[data-shape-pick]").forEach((pick) => {
    const value = next[pick.dataset.shapePick];
    pick.querySelectorAll("[data-choice]").forEach((button) => {
      const on = button.dataset.choice === value;
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  });
}

export function bindControls(root, onChange) {
  const syncHex = (name, raw) => {
    const color = root.querySelector(`[data-style="${name}"]`);
    const hexField = root.querySelector(`[data-hex="${name}"]`);
    const readout = root.querySelector(`[data-readout="${name}"]`);
    const next = hex(raw, color?.value || "#1F3A2E");
    if (color) color.value = next;
    if (hexField) hexField.value = next;
    if (readout) readout.textContent = next;
  };
  const emit = () => {
    const style = readControls(root);
    writeControls(root, style);
    onChange(style);
  };
  root.addEventListener("click", (event) => {
    const current = event.target.closest(".lr-font-current");
    if (current) {
      const pick = current.closest("[data-font-pick]");
      const list = pick.querySelector(".lr-font-list");
      const open = list.hidden;
      root.querySelectorAll(".lr-font-list").forEach((panel) => { panel.hidden = true; });
      root.querySelectorAll(".lr-font-current").forEach((button) => button.setAttribute("aria-expanded", "false"));
      list.hidden = !open;
      current.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }
    const fontButton = event.target.closest("[data-font]");
    if (fontButton) {
      const pick = fontButton.closest("[data-font-pick]");
      pick.querySelector("[data-style]").value = fontButton.dataset.font;
      pick.querySelector(".lr-font-list").hidden = true;
      pick.querySelector(".lr-font-current").setAttribute("aria-expanded", "false");
      emit();
      return;
    }
    const shapeButton = event.target.closest("[data-choice]");
    if (shapeButton) {
      shapeButton.closest("[data-shape-pick]").querySelector("[data-style]").value = shapeButton.dataset.choice;
      emit();
    }
  });
  root.addEventListener("input", (event) => {
    const hexField = event.target.closest("[data-hex]");
    if (hexField) syncHex(hexField.dataset.hex, hexField.value);
    emit();
  });
  root.addEventListener("change", () => {
    emit();
  });
}

export function mountTemplateCustomizer() {
  if (!document.body?.dataset.site || document.documentElement.classList.contains("is-embed")) return;
  if (document.querySelector(".lr-customizer")) return;

  if (!document.querySelector("link[data-lr-customizer]")) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = new URL("../css/customizer.css", import.meta.url).href;
    css.setAttribute("data-lr-customizer", "");
    document.head.append(css);
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "lr-customize-btn";
  button.textContent = "Customize";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "lr-customizer");

  const panel = document.createElement("section");
  panel.className = "lr-customizer";
  panel.id = "lr-customizer";
  panel.setAttribute("aria-label", "Customize");
  panel.innerHTML = `
    <div class="lr-custom-head">
      <h2>Customize</h2>
      <button type="button" class="lr-custom-close" aria-label="Close Customize">×</button>
    </div>
    ${customizerMarkup("template")}
    <div class="lr-custom-actions">
      <button type="button" class="lr-reset">Reset to Default</button>
      <a class="lr-use-style" href="../#order">Use This Style in My Order</a>
    </div>`;

  const nav = document.querySelector(".lr-switch");
  if (nav) nav.append(button);
  else document.body.append(button);
  document.body.append(panel);

  preloadCustomizerFonts();
  const start = readStyle() || defaultStyle();
  writeControls(panel, start);
  if (readStyle()) applyStyle(start);

  const setOpen = (open) => {
    panel.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
  };

  bindControls(panel, (style) => {
    saveStyle(style);
    applyStyle(style);
  });
  button.addEventListener("click", () => setOpen(!panel.classList.contains("is-open")));
  panel.querySelector(".lr-custom-close").addEventListener("click", () => setOpen(false));
  panel.querySelector(".lr-reset").addEventListener("click", () => {
    clearStyle();
    applyStyle(null);
    writeControls(panel, defaultStyle());
  });
  panel.querySelector(".lr-use-style").addEventListener("click", () => {
    saveStyle(readControls(panel));
  });
}

export function mountOrderCustomizer(details) {
  if (!details) return null;
  const host = details.querySelector("[data-custom-host]");
  if (!host) return null;
  host.innerHTML = customizerMarkup("order");
  preloadCustomizerFonts();
  const start = styleFromSearch() || readStyle() || defaultStyle();
  writeControls(host, start);
  bindControls(host, (style) => {
    saveStyle(style);
  });
  return {
    read: () => readControls(host),
    write: (style) => writeControls(host, style),
  };
}
