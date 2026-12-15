const KEY = "lr-features";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;
const narrow = matchMedia("(max-width: 860px)");

const categories = [
  ["page", "Page Transitions"],
  ["scroll", "Scroll Effects"],
  ["text", "Text Effects"],
  ["hover", "Hover and Buttons"],
  ["image", "Image and Gallery"],
  ["layout", "Layout and Navigation"],
  ["backgrounds", "Backgrounds"],
  ["cards", "Cards and Content"],
  ["loading", "Loading and Micro-interactions"],
  ["forms", "Forms and Inputs"],
  ["data", "Data and Counters"],
  ["cursor", "Cursor Effects"],
];

const features = [
  ["crossfade", "Crossfade", "One screen fades into the next.", "page", "Click", 1, 1],
  ["slide-over", "Slide Over", "A new screen slides in from the side.", "page", "Click", 1, 1],
  ["rise-in", "Rise In", "Content rises into place.", "page", "Click", 1, 1],
  ["scale-in", "Scale In", "A panel grows to full size.", "page", "Click", 1, 1],
  ["wipe", "Wipe", "A reveal sweeps across the screen.", "page", "Click", 1, 1],
  ["shared-move", "Shared Move", "An element travels to its next spot.", "page", "Click", 1, 1],
  ["fade-up", "Fade Up", "Text fades in as it comes up.", "scroll", "Scroll", 1, 0],
  ["parallax-shift", "Parallax Shift", "Layers move at different speeds.", "scroll", "Scroll", 1, 0],
  ["sticky-stack", "Sticky Stack", "Cards stack as you scroll.", "scroll", "Scroll", 1, 0],
  ["progress-line", "Progress Line", "A line fills as you move forward.", "scroll", "Scroll", 1, 0],
  ["reveal-mask", "Reveal Mask", "A mask opens over the words.", "scroll", "Scroll", 1, 0],
  ["snap-panels", "Snap Panels", "Sections settle into place.", "scroll", "Scroll", 1, 0],
  ["horizontal-drift", "Horizontal Drift", "A row glides sideways.", "scroll", "Scroll", 1, 0],
  ["scale-on-scroll", "Scale on Scroll", "A block grows as it enters.", "scroll", "Scroll", 1, 0],
  ["word-rise", "Word Rise", "Words arrive one after another.", "text", "Watch", 1, 0],
  ["letter-spacing", "Letter Spacing", "Letters relax into a natural width.", "text", "Watch", 1, 0],
  ["gradient-text", "Gradient Text", "Color moves through the letters.", "text", "Watch", 1, 0],
  ["underline-draw", "Underline Draw", "A line draws itself under a word.", "text", "Watch", 1, 0],
  ["typewriter", "Typewriter", "Letters appear in a steady beat.", "text", "Watch", 1, 0],
  ["highlight-sweep", "Highlight Sweep", "A marker sweeps across a phrase.", "text", "Watch", 1, 0],
  ["scramble-settle", "Scramble Settle", "Letters shuffle, then settle.", "text", "Watch", 1, 0],
  ["fill-sweep", "Fill Sweep", "Color fills the button from the left.", "hover", "Hover", 0, 0],
  ["lift", "Lift", "A card rises under the pointer.", "hover", "Hover", 0, 0],
  ["outline-draw", "Outline Draw", "The border draws itself.", "hover", "Hover", 0, 0],
  ["icon-slide", "Icon Slide", "An arrow nudges to the side.", "hover", "Hover", 0, 0],
  ["press", "Press", "The control sinks when pressed.", "hover", "Hover", 0, 0],
  ["soft-glow", "Soft Glow", "A quiet glow appears around it.", "hover", "Watch", 1, 0],
  ["ken-burns", "Ken Burns", "A slow zoom across a frame.", "image", "Watch", 1, 0],
  ["zoom-frame", "Zoom Frame", "The frame zooms in on hover.", "image", "Hover", 0, 0],
  ["caption-rise", "Caption Rise", "A caption slides up over the frame.", "image", "Hover", 0, 0],
  ["before-and-after", "Before and After", "Drag to compare two views.", "image", "Drag", 0, 0],
  ["grid-shuffle", "Grid Shuffle", "Tiles settle into a grid.", "image", "Watch", 1, 0],
  ["lightbox-frame", "Lightbox Frame", "A closer view opens over the page.", "image", "Click", 0, 0],
  ["sticky-bar", "Sticky Bar", "A bar stays put while content moves.", "layout", "Scroll", 0, 0],
  ["off-canvas", "Off Canvas", "A side panel opens on tap.", "layout", "Click", 0, 0],
  ["mega-menu", "Mega Menu", "A wide panel of choices opens.", "layout", "Click", 0, 0],
  ["scroll-spy", "Scroll Spy", "The marker follows the section in view.", "layout", "Scroll", 0, 0],
  ["back-to-top", "Back to Top", "A shortcut returns to the start.", "layout", "Scroll", 0, 0],
  ["split-panel", "Split Panel", "Two halves open from the center.", "layout", "Watch", 1, 0],
  ["soft-gradient", "Soft Gradient", "A gentle wash of color.", "backgrounds", "Watch", 1, 0],
  ["parallax-band", "Parallax Band", "A band shifts behind the content.", "backgrounds", "Scroll", 1, 0],
  ["floating-particles", "Floating Particles", "Small dots drift upward.", "backgrounds", "Watch", 1, 0],
  ["noise-grain", "Noise Grain", "A fine grain sits over the color.", "backgrounds", "Watch", 1, 0],
  ["blob-drift", "Blob Drift", "A soft shape slowly changes.", "backgrounds", "Watch", 1, 0],
  ["mesh-glow", "Mesh Glow", "Several lights blend and move.", "backgrounds", "Watch", 1, 0],
  ["flip-card", "Flip Card", "Tap to turn the card over.", "cards", "Click", 0, 0],
  ["tilt-card", "Tilt Card", "The card leans with the pointer.", "cards", "Hover", 0, 0],
  ["accordion", "Accordion", "A section opens and closes.", "cards", "Click", 0, 0],
  ["tabs", "Tabs", "Switch between short panels.", "cards", "Click", 0, 0],
  ["carousel", "Carousel", "Step through a row of panels.", "cards", "Click", 0, 0],
  ["marquee", "Marquee", "A line of text travels across.", "cards", "Watch", 1, 0],
  ["stacked-cards", "Stacked Cards", "Cards rest in a stack.", "cards", "Scroll", 1, 0],
  ["expand-card", "Expand Card", "A card opens for more.", "cards", "Click", 0, 0],
  ["spinner", "Spinner", "A ring turns while work finishes.", "loading", "Watch", 1, 0],
  ["skeleton", "Skeleton", "Soft lines stand in while content loads.", "loading", "Watch", 1, 0],
  ["check-pop", "Check Pop", "A check mark confirms the action.", "loading", "Watch", 1, 0],
  ["progress-ring", "Progress Ring", "A ring fills toward done.", "loading", "Watch", 1, 0],
  ["toast", "Toast", "A short note slides into view.", "loading", "Watch", 1, 0],
  ["pulse-dot", "Pulse Dot", "A dot pulses to show life.", "loading", "Watch", 1, 0],
  ["floating-label", "Floating Label", "The label lifts when you type.", "forms", "Type", 0, 0],
  ["toggle-switch", "Toggle Switch", "Tap to turn a setting on or off.", "forms", "Click", 0, 0],
  ["segmented-control", "Segmented Control", "Choose one of a few options.", "forms", "Click", 0, 0],
  ["range-slider", "Range Slider", "Drag to set a level.", "forms", "Drag", 0, 0],
  ["field-check", "Field Check", "A check appears when a field is ready.", "forms", "Type", 0, 0],
  ["count-up", "Count Up", "A number climbs to its total.", "data", "Scroll", 1, 0],
  ["bar-grow", "Bar Grow", "Bars rise to their values.", "data", "Scroll", 1, 0],
  ["donut-chart", "Donut Chart", "A ring shows a share of the whole.", "data", "Scroll", 1, 0],
  ["stat-tick", "Stat Tick", "A figure steps up to the latest value.", "data", "Scroll", 1, 0],
  ["dot-follower", "Dot Follower", "A dot follows the pointer.", "cursor", "Hover", 0, 0],
  ["hover-ring", "Hover Ring", "A ring rests around the pointer.", "cursor", "Hover", 0, 0],
  ["spotlight", "Spotlight", "Light follows where you point.", "cursor", "Hover", 0, 0],
  ["trail-fade", "Trail Fade", "A short trail follows along.", "cursor", "Hover", 0, 0],
].map(([id, name, desc, cat, cue, replay, fill]) => ({ id, name, desc, cat, cue, replay: !!replay, fill: !!fill }));

const catLabel = Object.fromEntries(categories);
const byId = Object.fromEntries(features.map((feature) => [feature.id, feature]));

const panel = document.getElementById("panel");
const panelList = document.getElementById("panel-list");
const search = document.getElementById("feature-search");
const empty = document.getElementById("feature-empty");
const viewport = document.getElementById("viewport");
const scene = document.getElementById("scene");
const cue = document.getElementById("cue");
const cueLabel = document.getElementById("cue-label");
const replayBtn = document.getElementById("replay");
const cursorLayer = document.getElementById("cursor-layer");
const showName = document.getElementById("show-name");
const showDesc = document.getElementById("show-desc");
const orderToggle = document.getElementById("order-toggle");
const picker = document.getElementById("picker");
const pickerName = document.getElementById("picker-name");
const pickerCat = document.getElementById("picker-cat");
const fakeUrl = document.getElementById("fake-url");
const slot = document.getElementById("browser-slot");
const backdrop = document.getElementById("sheet-backdrop");

let currentId = "";
let abort = null;
let gsapCtx = null;
let watchTimer = 0;
let cueFrame = 0;

if (window.gsap && window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

function esc(value) {
  return String(value).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
}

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
  paintOrder();
}

function nav(withTurn) {
  const turn = withTurn ? `<button type="button" class="turn">Next</button>` : "";
  return `<header class="mini-nav"><strong>Northline</strong><nav><span>Work</span><span>Visit</span>${turn}</nav></header>`;
}

function hero(title, lede, titleClass) {
  return `<section class="mini-hero"><p class="mini-kicker">Sample</p><h2 class="mini-title${titleClass ? ` ${titleClass}` : ""}">${esc(title)}</h2><p class="mini-lede">${esc(lede)}</p></section>`;
}

function cards() {
  return `<section class="mini-cards"><article class="mini-card"><h3>Studio</h3><p>A calm first block.</p></article><article class="mini-card"><h3>Hours</h3><p>Open by appointment.</p></article><article class="mini-card"><h3>Visit</h3><p>A short walk from the park.</p></article></section>`;
}

function blocks() {
  return `<section class="mini-block reveal"><h3>Down the Page</h3><p>This block meets you as you scroll.</p></section><section class="mini-block reveal"><h3>Further Still</h3><p>Another section, a little lower.</p></section><div class="mini-spacer"></div><section class="mini-block reveal"><h3>The Last Note</h3><p>You reached the end of the sample.</p></section>`;
}

function wrap(id, inner) {
  return `<article class="mini fx-${id}">${inner}</article>`;
}

function pagesHtml(id) {
  const mover = id === "shared-move" ? `<span class="mover" aria-hidden="true">N</span>` : "";
  const slot = id === "shared-move" ? `<span class="slot slot-a"></span>` : "";
  const slotB = id === "shared-move" ? `<span class="slot slot-b"></span>` : "";
  return `<div class="pages">${mover}<section class="sheet sheet-a">${nav(true)}${hero("A Place to Begin", "This is the first page of the sample.")}${slot}${cards()}</section><section class="sheet sheet-b">${nav(true)}${hero("The Next Page", "The transition brought you here.")}${slotB}<section class="mini-block"><h3>Arrived</h3><p>A second page, inside the same window.</p></section></section></div>`;
}

function tallHtml(id) {
  const line = id === "progress-line" ? `<div class="line" aria-hidden="true"><i></i></div>` : "";
  const visual = `<div class="mini-visual" aria-hidden="true"></div>`;
  let mid = cards();
  if (id === "sticky-stack" || id === "stacked-cards") {
    mid = `<article class="mini-card stack-card"><h3>One</h3><p>The first card stays put.</p></article><article class="mini-card stack-card"><h3>Two</h3><p>The next card stacks on top.</p></article><article class="mini-card stack-card"><h3>Three</h3><p>A third card joins the pile.</p></article>`;
  }
  if (id === "horizontal-drift") {
    mid = `<div class="drift-wrap"><div class="drift"><span>One</span><span>Two</span><span>Three</span><span>Four</span><span>Five</span></div></div>`;
  }
  if (id === "scroll-spy") {
    mid = `<section class="mini-block" data-spy><h3>First</h3><p>The marker follows this section.</p></section><section class="mini-block" data-spy><h3>Second</h3><p>Keep scrolling.</p></section><section class="mini-block" data-spy><h3>Third</h3><p>The last marked section.</p></section>`;
  }
  const spy = id === "scroll-spy" ? `<span class="spy-dot on"></span><span class="spy-dot"></span><span class="spy-dot"></span>` : "";
  const top = id === "back-to-top" ? `<button type="button" class="totop" hidden>Top</button>` : "";
  const band = id === "parallax-band" ? `<div class="band"></div>` : "";
  return wrap(id, `${line}${nav(false)}${spy ? `<p class="mini-kicker" style="padding:0.4rem 0.9rem 0">${spy}</p>` : ""}${hero("A Place to Begin", "Scroll this sample page.")}${visual}${band}${mid}${blocks()}${top}`);
}

function shortHtml(id, body) {
  const inner = body || `${hero("A Place to Begin", "A single sample page.")}<div class="mini-visual" aria-hidden="true"></div>${cards()}`;
  return wrap(id, `${nav(false)}${inner}`);
}

function htmlFor(feature) {
  const id = feature.id;
  if (feature.cat === "page") return pagesHtml(id);
  if (id === "snap-panels") {
    return wrap(id, `<section class="snap"><p class="mini-kicker">01</p><h2 class="mini-title">First</h2><p>Scroll, and the next section settles into place.</p></section><section class="snap"><p class="mini-kicker">02</p><h2 class="mini-title">Second</h2><p>Each panel takes the window.</p></section><section class="snap"><p class="mini-kicker">03</p><h2 class="mini-title">Third</h2><p>A short sample, nothing more.</p></section>`);
  }
  if (["fade-up", "parallax-shift", "sticky-stack", "progress-line", "reveal-mask", "horizontal-drift", "scale-on-scroll", "sticky-bar", "scroll-spy", "back-to-top", "parallax-band", "stacked-cards", "count-up", "bar-grow", "donut-chart", "stat-tick"].includes(id)) {
    let extra = "";
    if (id === "count-up" || id === "stat-tick") extra = `<section class="mini-block stat-block"><p class="stat" data-count="${id === "count-up" ? 128 : 24}">0</p><p>A sample figure.</p></section>`;
    if (id === "bar-grow") extra = `<section class="mini-block stat-block"><div class="bars"><i style="--h:70%"></i><i style="--h:45%"></i><i style="--h:88%"></i></div></section>`;
    if (id === "donut-chart") extra = `<section class="mini-block stat-block"><svg class="donut" viewBox="0 0 36 36" aria-hidden="true"><circle class="bg" cx="18" cy="18" r="15"></circle><circle class="fg" cx="18" cy="18" r="15" pathLength="100"></circle></svg></section>`;
    const base = tallHtml(id);
    return extra ? base.replace("</article>", `${extra}</article>`) : base;
  }
  if (id === "word-rise") return shortHtml(id, hero("Words Arrive Here", "Each word comes in on its own."));
  if (id === "letter-spacing") return shortHtml(id, hero("Spacing", "Letters relax into a natural width."));
  if (id === "gradient-text") return shortHtml(id, hero("Gradient", "Color moves through the letters.", "gtext"));
  if (id === "underline-draw") return shortHtml(id, hero("Underline", "A line draws itself.", "uline"));
  if (id === "typewriter") return shortHtml(id, hero("Hello there friend", "Letters appear in a steady beat.", "type"));
  if (id === "highlight-sweep") return shortHtml(id, hero("Highlight", "A marker sweeps across.", "mark"));
  if (id === "scramble-settle") return shortHtml(id, `<section class="mini-hero"><p class="mini-kicker">Sample</p><h2 class="mini-title" data-text="SETTLE IN">SETTLE IN</h2><p class="mini-lede">Letters shuffle, then settle.</p></section>`);
  if (id === "fill-sweep") return shortHtml(id, `${hero("A Place to Begin", "Hover the button, or tap it.")}<p><button type="button" class="mini-btn"><span>Look Closer</span></button></p>`);
  if (id === "press") return shortHtml(id, `${hero("A Place to Begin", "Press the button.")}<p><button type="button" class="mini-btn">Look Closer</button></p>`);
  if (id === "icon-slide") return shortHtml(id, `${hero("A Place to Begin", "Hover the button.")}<p><button type="button" class="mini-btn">Next <i>→</i></button></p>`);
  if (id === "outline-draw") return shortHtml(id, `${hero("A Place to Begin", "Hover the button.")}<p><button type="button" class="mini-btn draw"><svg viewBox="0 0 160 44" aria-hidden="true"><rect x="1.5" y="1.5" width="157" height="41" rx="20" pathLength="100"></rect></svg><span>Open</span></button></p>`);
  if (id === "before-and-after") return shortHtml(id, `${hero("Compare", "Drag across the frame.")}<div class="ba" style="--pos:55%"><span class="ba-a"></span><span class="ba-b"></span><span class="ba-handle"></span></div>`);
  if (id === "grid-shuffle") return shortHtml(id, `${hero("A Grid", "Tiles settle into place.")}<div class="cells"><i class="cell"></i><i class="cell"></i><i class="cell"></i><i class="cell"></i></div>`);
  if (id === "lightbox-frame") return shortHtml(id, `${hero("A Frame", "Open a closer view.")}<div class="mini-visual"><button type="button" class="mini-btn open-light">View</button><div class="lightbox">Closer look</div></div>`);
  if (id === "caption-rise") return shortHtml(id, `${hero("A Frame", "Hover the frame.")}<div class="mini-visual"><span class="cap">Caption</span></div>`);
  if (id === "zoom-frame") return shortHtml(id, `${hero("A Frame", "Hover the frame.")}<div class="mini-visual"></div>`);
  if (id === "off-canvas") return wrap(id, `${nav(false).replace("</nav>", `<button type="button" class="turn open-drawer">Menu</button></nav>`)}<div class="drawer"><strong>Menu</strong><span>Work</span><span>Visit</span><span>Notes</span></div>${hero("A Place to Begin", "Open the menu.")}`);
  if (id === "mega-menu") return wrap(id, `${nav(false).replace("</nav>", `<button type="button" class="turn open-mega">Menu</button></nav>`)}<div class="mega"><i></i><i></i><i></i><i></i></div>${hero("A Place to Begin", "Open the wide menu.")}`);
  if (id === "split-panel") return shortHtml(id, `${hero("Two Halves", "They open from the center.")}<div class="mini-cards"><div class="half"></div><div class="half alt"></div></div>`);
  if (id === "floating-particles") return shortHtml(id, `${hero("A Quiet Field", "Dots drift on the color.")}<div class="mini-visual"><i class="bit" style="left:18%;top:60%"></i><i class="bit" style="left:40%;top:30%"></i><i class="bit" style="left:62%;top:55%"></i><i class="bit" style="left:78%;top:28%"></i></div>`);
  if (id === "noise-grain") return shortHtml(id, `${hero("Grain", "A fine texture over the color.")}<div class="mini-visual"><span class="grain"></span></div>`);
  if (id === "blob-drift") return shortHtml(id, `${hero("A Soft Shape", "It changes slowly.")}<div class="mini-visual"><span class="blob"></span></div>`);
  if (id === "flip-card") return shortHtml(id, `${hero("A Card", "Turn it over.")}<button type="button" class="flip" aria-pressed="false" aria-label="Flip card"><span class="flip-inner"><span class="face front">Front</span><span class="face back">Back</span></span></button>`);
  if (id === "tilt-card") return shortHtml(id, `${hero("A Card", "Move across the card.")}<article class="mini-card tilt"><h3>Tilt</h3><p>The card leans with you.</p></article>`);
  if (id === "accordion") return shortHtml(id, `${hero("Notes", "Open a section.")}<div class="acc"><button type="button" data-acc aria-expanded="false">First</button><p hidden>A short note.</p><button type="button" data-acc aria-expanded="false">Second</button><p hidden>Another note.</p></div>`);
  if (id === "tabs") return shortHtml(id, `${hero("Panels", "Switch the panel.")}<div class="tab-row"><button type="button" data-tab data-label="Alpha" aria-selected="true">A</button><button type="button" data-tab data-label="Beta">B</button><button type="button" data-tab data-label="Gamma">C</button></div><p class="mini-block tab-panel">Alpha</p>`);
  if (id === "carousel") return shortHtml(id, `${hero("A Row", "Step through the panels.")}<div class="car-view"><div class="car-track"><div>One</div><div>Two</div><div>Three</div></div></div><div class="car-row"><button type="button" data-car="-1">Previous</button><button type="button" data-car="1">Next</button></div>`);
  if (id === "marquee") return shortHtml(id, `${hero("A Line", "Text travels across.")}<div class="marquee"><div class="marquee-row"><span>Northline · Sample · Northline · Sample ·</span><span>Northline · Sample · Northline · Sample ·</span></div></div>`);
  if (id === "expand-card") return shortHtml(id, `${hero("A Card", "Open it for more.")}<article class="mini-card"><h3>Details</h3><p>A short start.</p><p class="more" hidden>Here is the rest of the note, still on the same card.</p><button type="button" class="turn open-more" aria-expanded="false">Read</button></article>`);
  if (id === "spinner") return shortHtml(id, `${hero("Working", "A ring turns while this finishes.")}<div class="spin"></div>`);
  if (id === "skeleton") return shortHtml(id, `${hero("Loading", "Soft lines stand in.")}<div class="skel"><i></i><i style="width:80%"></i><i style="width:55%"></i></div>`);
  if (id === "check-pop") return shortHtml(id, `${hero("Saved", "A check confirms it.")}<span class="pop"><svg viewBox="0 0 24 24" width="64" height="64" aria-hidden="true"><path d="M5 12 l4 4 l10 -10" fill="none" stroke="#1f3a2e" stroke-width="2.5" stroke-linecap="round"></path></svg></span>`);
  if (id === "progress-ring") return shortHtml(id, `${hero("Almost Done", "The ring fills.")}<svg class="donut" viewBox="0 0 36 36" aria-hidden="true"><circle class="bg" cx="18" cy="18" r="15"></circle><circle class="fg" cx="18" cy="18" r="15" pathLength="100"></circle></svg>`);
  if (id === "toast") return shortHtml(id, `${hero("A Note", "It slides into view.")}<div class="toast">Saved</div>`);
  if (id === "pulse-dot") return shortHtml(id, `${hero("Live", "A dot keeps time.")}<span class="pulse"></span>`);
  if (id === "floating-label") return shortHtml(id, `${hero("Your Name", "Type in the field.")}<label class="float"><input placeholder=" " aria-label="Name"><span>Name</span></label>`);
  if (id === "toggle-switch") return shortHtml(id, `${hero("A Setting", "Turn it on or off.")}<button type="button" class="switch" aria-pressed="false" aria-label="Toggle"><i></i></button>`);
  if (id === "segmented-control") return shortHtml(id, `${hero("A Choice", "Pick one option.")}<div class="seg"><button type="button" data-seg aria-pressed="true">Day</button><button type="button" data-seg>Week</button><button type="button" data-seg>Year</button></div>`);
  if (id === "range-slider") return shortHtml(id, `${hero("A Level", "Drag the control.")}<input class="range" type="range" value="40" aria-label="Level">`);
  if (id === "field-check") return shortHtml(id, `${hero("A Field", "Type a few letters.")}<label class="fcheck"><input aria-label="Sample field" placeholder="Type here"><svg class="tick-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 l4 4 l10 -10" fill="none" stroke="#1f3a2e" stroke-width="2.5"></path></svg></label>`);
  if (id === "dot-follower" || id === "hover-ring" || id === "spotlight" || id === "trail-fade") {
    return shortHtml(id, `${hero("Move Across", "The pointer leads.")}<div class="mini-visual"></div>${cards()}`);
  }
  return shortHtml(id);
}

function interact() {
  cue.classList.add("is-gone");
}

function cueText(cueName) {
  const touch = coarse || narrow.matches || matchMedia("(pointer: coarse)").matches;
  if (touch && (cueName === "Click" || cueName === "Hover")) return "Tap";
  return cueName;
}

function press(root, selector, api) {
  const down = (event) => {
    const el = event.target.closest(selector);
    if (!el || !root.contains(el)) return;
    api.interact();
    el.classList.add("is-pressed");
    root.classList.add("is-hot");
  };
  const clear = () => root.querySelectorAll(".is-pressed").forEach((el) => el.classList.remove("is-pressed"));
  root.addEventListener("pointerdown", down, { signal: api.signal });
  root.addEventListener("pointerup", clear, { signal: api.signal });
  root.addEventListener("pointerleave", clear, { signal: api.signal });
}

function bindPages(root, api, type) {
  const sheet = root.querySelector(".sheet-b");
  const go = () => {
    api.interact();
    const showB = sheet.dataset.on !== "1";
    sheet.dataset.on = showB ? "1" : "0";
    const gsap = window.gsap;
    if (!showB) {
      if (gsap) gsap.set(sheet, { autoAlpha: 0, xPercent: 0, y: 0, scale: 1, clearProps: "clipPath" });
      else { sheet.style.visibility = "hidden"; sheet.style.opacity = "0"; }
      moveToken(root, ".slot-a", api, false);
      return;
    }
    if (api.reduced || !gsap) {
      sheet.style.visibility = "visible";
      sheet.style.opacity = "1";
      sheet.style.transform = "none";
      moveToken(root, ".slot-b", api, false);
      return;
    }
    const from = {
      fade: { autoAlpha: 0 },
      slide: { autoAlpha: 1, xPercent: 100 },
      rise: { autoAlpha: 0, y: 48 },
      scale: { autoAlpha: 0, scale: 0.84 },
      wipe: { autoAlpha: 1, clipPath: "inset(0 100% 0 0)" },
      shared: { autoAlpha: 0 },
    }[type];
    const to = {
      fade: { autoAlpha: 1, duration: 0.55, overwrite: "auto" },
      slide: { xPercent: 0, duration: 0.55, overwrite: "auto" },
      rise: { autoAlpha: 1, y: 0, duration: 0.55, overwrite: "auto" },
      scale: { autoAlpha: 1, scale: 1, duration: 0.5, overwrite: "auto" },
      wipe: { clipPath: "inset(0 0% 0 0)", duration: 0.6, overwrite: "auto" },
      shared: { autoAlpha: 1, duration: 0.45, overwrite: "auto" },
    }[type];
    gsap.fromTo(sheet, from, to);
    if (type === "shared") moveToken(root, ".slot-b", api, true);
  };
  root.querySelectorAll(".turn").forEach((btn) => btn.addEventListener("click", go, { signal: api.signal }));
  if (type === "shared") moveToken(root, ".slot-a", api, false);
}

function moveToken(root, slotSel, api, animate) {
  const mover = root.querySelector(".mover");
  const slot = root.querySelector(slotSel);
  const host = root.querySelector(".pages");
  if (!mover || !slot || !host) return;
  const hostBox = host.getBoundingClientRect();
  const box = slot.getBoundingClientRect();
  const left = box.left - hostBox.left;
  const top = box.top - hostBox.top;
  if (animate && window.gsap && !api.reduced) {
    window.gsap.to(mover, { left, top, duration: 0.55, ease: "power2.inOut" });
  } else {
    mover.style.left = `${left}px`;
    mover.style.top = `${top}px`;
  }
}

function onEnter(viewport, el, api, fn) {
  if (!el) return;
  if (api.reduced) { fn(); return; }
  if (window.gsap && window.ScrollTrigger) {
    window.ScrollTrigger.create({
      scroller: viewport,
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: fn,
    });
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      fn();
      io.disconnect();
    }
  }, { root: viewport, threshold: 0.35 });
  io.observe(el);
  api.signal.addEventListener("abort", () => io.disconnect());
}

function bindScroll(id, root, viewport, api) {
  const gsap = window.gsap;
  if (id === "fade-up" || id === "reveal-mask") {
    root.querySelectorAll(".reveal, .mini-title").forEach((el) => {
      if (api.reduced || !gsap || !window.ScrollTrigger) return;
      gsap.from(el, {
        y: id === "reveal-mask" ? 0 : 32,
        autoAlpha: id === "reveal-mask" ? 1 : 0,
        clipPath: id === "reveal-mask" ? "inset(0 100% 0 0)" : "none",
        duration: 0.6,
        scrollTrigger: { scroller: viewport, trigger: el, start: "top 90%", toggleActions: "play none none none" },
      });
    });
  }
  if (id === "parallax-shift" || id === "scale-on-scroll") {
    const visual = root.querySelector(".mini-visual");
    if (visual && !api.reduced && gsap && window.ScrollTrigger) {
      gsap.to(visual, {
        y: id === "parallax-shift" ? 80 : 0,
        scale: id === "scale-on-scroll" ? 1.08 : 1,
        ease: "none",
        scrollTrigger: { scroller: viewport, trigger: visual, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  }
  if (id === "progress-line") {
    const line = root.querySelector(".line i");
    const apply = () => {
      const max = viewport.scrollHeight - viewport.clientHeight;
      const p = max > 0 ? viewport.scrollTop / max : 0;
      if (line) line.style.transform = `scaleX(${p})`;
    };
    if (!api.reduced && gsap && window.ScrollTrigger) {
      window.ScrollTrigger.create({ scroller: viewport, start: 0, end: "max", scrub: true, onUpdate: apply });
    } else {
      viewport.addEventListener("scroll", apply, { signal: api.signal, passive: true });
      apply();
    }
  }
  if (id === "horizontal-drift" || id === "parallax-band") {
    const el = root.querySelector(id === "horizontal-drift" ? ".drift" : ".band");
    if (el && !api.reduced && gsap && window.ScrollTrigger) {
      gsap.to(el, {
        x: id === "horizontal-drift" ? -180 : 40,
        ease: "none",
        scrollTrigger: { scroller: viewport, trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  }
  if (id === "snap-panels") {
    viewport.classList.add("is-snap");
    const height = viewport.clientHeight;
    root.querySelectorAll(".snap").forEach((el) => { el.style.minHeight = `${height}px`; });
  }
  if (id === "scroll-spy") {
    const sections = [...root.querySelectorAll("[data-spy]")];
    const dots = [...root.querySelectorAll(".spy-dot")];
    const mark = () => {
      const host = viewport.getBoundingClientRect().top;
      let index = 0;
      sections.forEach((sec, i) => {
        if (sec.getBoundingClientRect().top - host < viewport.clientHeight * 0.45) index = i;
      });
      dots.forEach((dot, i) => dot.classList.toggle("on", i === index));
    };
    viewport.addEventListener("scroll", mark, { signal: api.signal, passive: true });
    mark();
  }
  if (id === "back-to-top") {
    const btn = root.querySelector(".totop");
    viewport.addEventListener("scroll", () => { btn.hidden = viewport.scrollTop < 48; }, { signal: api.signal, passive: true });
    btn.addEventListener("click", () => {
      api.interact();
      viewport.scrollTo({ top: 0, behavior: api.reduced ? "auto" : "smooth" });
    }, { signal: api.signal });
  }
  if (id === "count-up" || id === "stat-tick") {
    const el = root.querySelector(".stat");
    const end = Number(el?.dataset.count || 0);
    onEnter(viewport, root.querySelector(".stat-block"), api, () => {
      if (!el) return;
      if (api.reduced || !gsap) { el.textContent = String(end); return; }
      const state = { n: 0 };
      gsap.to(state, { n: end, duration: 0.9, ease: "power2.out", onUpdate: () => { el.textContent = String(Math.round(state.n)); } });
    });
  }
  if (id === "bar-grow") {
    onEnter(viewport, root.querySelector(".stat-block"), api, () => {
      if (api.reduced || !gsap) {
        root.querySelectorAll(".bars i").forEach((bar) => { bar.style.transform = "scaleY(1)"; });
        return;
      }
      gsap.to(root.querySelectorAll(".bars i"), { scaleY: 1, duration: 0.7, stagger: 0.08, ease: "power2.out" });
    });
  }
  if (id === "donut-chart" || id === "progress-ring") {
    const ring = root.querySelector(".fg");
    const play = () => {
      if (!ring) return;
      if (api.reduced || !gsap) { ring.style.strokeDashoffset = "28"; return; }
      gsap.fromTo(ring, { strokeDashoffset: 100 }, { strokeDashoffset: 28, duration: 0.9, ease: "power2.out" });
    };
    if (id === "donut-chart") onEnter(viewport, root.querySelector(".stat-block"), api, play);
    else play();
  }
}

function bindCursor(id, api) {
  cursorLayer.hidden = false;
  const kind = id === "hover-ring" ? "ring" : id === "spotlight" ? "spot" : id === "trail-fade" ? "trail" : "dot";
  cursorLayer.innerHTML = kind === "spot"
    ? `<div class="spot"></div>`
    : kind === "trail"
      ? `<span class="follow"></span><span class="follow"></span><span class="follow"></span>`
      : `<span class="follow${kind === "ring" ? " ring" : ""}"></span>`;
  const move = (event) => {
    const rect = viewport.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const spot = cursorLayer.querySelector(".spot");
    if (spot) {
      spot.style.setProperty("--x", `${x}px`);
      spot.style.setProperty("--y", `${y}px`);
    }
    cursorLayer.querySelectorAll(".follow").forEach((el, index) => {
      el.style.transform = `translate(${x - index * 14}px, ${y}px) translate(-50%, -50%)`;
    });
  };
  viewport.addEventListener("pointermove", (event) => { api.interact(); move(event); }, { signal: api.signal });
  viewport.addEventListener("pointerdown", (event) => { api.interact(); move(event); }, { signal: api.signal });
}

function bindScene(feature, root, viewport, api) {
  const id = feature.id;
  api.interact = interact;
  if (feature.cat === "page") {
    bindPages(root, api, id === "crossfade" ? "fade" : id === "slide-over" ? "slide" : id === "rise-in" ? "rise" : id === "scale-in" ? "scale" : id === "wipe" ? "wipe" : "shared");
    return;
  }
  if (["fade-up", "parallax-shift", "sticky-stack", "progress-line", "reveal-mask", "snap-panels", "horizontal-drift", "scale-on-scroll", "scroll-spy", "back-to-top", "parallax-band", "count-up", "bar-grow", "donut-chart", "stat-tick", "progress-ring"].includes(id)) {
    bindScroll(id, root, viewport, api);
  }
  if (id === "word-rise") {
    const title = root.querySelector(".mini-title");
    if (title && !api.reduced && window.gsap) {
      const words = title.textContent.trim().split(/\s+/);
      title.innerHTML = words.map((word) => `<span class="w">${esc(word)}</span>`).join("");
      window.gsap.from(title.querySelectorAll(".w"), { y: 16, autoAlpha: 0, stagger: 0.07, duration: 0.45 });
    }
  }
  if (id === "scramble-settle") {
    const el = root.querySelector(".mini-title");
    const finalText = el.dataset.text || el.textContent;
    if (api.reduced) el.textContent = finalText;
    else {
      const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      let frame = 0;
      const timer = setInterval(() => {
        frame += 1;
        el.textContent = [...finalText].map((ch, index) => (ch === " " || frame > index + 6 ? ch : alphabet[Math.floor(Math.random() * alphabet.length)])).join("");
        if (frame > 20) { clearInterval(timer); el.textContent = finalText; }
      }, 40);
      api.signal.addEventListener("abort", () => clearInterval(timer));
    }
  }
  if (["fill-sweep", "press", "icon-slide", "outline-draw"].includes(id)) press(root, ".mini-btn", api);
  if (id === "lift") press(root, ".mini-card", api);
  if (id === "zoom-frame" || id === "caption-rise") press(root, ".mini-visual", api);
  if (id === "before-and-after") {
    const ba = root.querySelector(".ba");
    const move = (clientX) => {
      const rect = ba.getBoundingClientRect();
      const p = Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100));
      ba.style.setProperty("--pos", `${p}%`);
      api.interact();
    };
    ba.addEventListener("pointerdown", (event) => { ba.setPointerCapture(event.pointerId); move(event.clientX); }, { signal: api.signal });
    ba.addEventListener("pointermove", (event) => { if (ba.hasPointerCapture(event.pointerId)) move(event.clientX); }, { signal: api.signal });
  }
  if (id === "lightbox-frame") {
    root.querySelector(".open-light").addEventListener("click", () => {
      api.interact();
      root.querySelector(".lightbox").classList.toggle("is-open");
    }, { signal: api.signal });
  }
  if (id === "off-canvas") {
    root.querySelector(".open-drawer").addEventListener("click", () => {
      api.interact();
      root.querySelector(".drawer").classList.toggle("is-open");
    }, { signal: api.signal });
  }
  if (id === "mega-menu") {
    root.querySelector(".open-mega").addEventListener("click", () => {
      api.interact();
      root.querySelector(".mega").classList.toggle("is-open");
    }, { signal: api.signal });
  }
  if (id === "flip-card") {
    root.querySelector(".flip").addEventListener("click", (event) => {
      api.interact();
      const on = event.currentTarget.classList.toggle("is-flipped");
      event.currentTarget.setAttribute("aria-pressed", on ? "true" : "false");
    }, { signal: api.signal });
  }
  if (id === "tilt-card") {
    const card = root.querySelector(".tilt");
    card.addEventListener("pointermove", (event) => {
      api.interact();
      if (api.reduced) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
    }, { signal: api.signal });
    card.addEventListener("pointerdown", (event) => {
      api.interact();
      if (api.reduced) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
    }, { signal: api.signal });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; }, { signal: api.signal });
  }
  if (id === "accordion") {
    root.querySelectorAll("[data-acc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        api.interact();
        const panel = btn.nextElementSibling;
        const open = panel.hidden;
        root.querySelectorAll("[data-acc]").forEach((other) => {
          other.setAttribute("aria-expanded", "false");
          if (other.nextElementSibling) other.nextElementSibling.hidden = true;
        });
        if (open) { panel.hidden = false; btn.setAttribute("aria-expanded", "true"); }
      }, { signal: api.signal });
    });
  }
  if (id === "tabs") {
    root.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        api.interact();
        root.querySelectorAll("[data-tab]").forEach((other) => other.setAttribute("aria-selected", "false"));
        btn.setAttribute("aria-selected", "true");
        root.querySelector(".tab-panel").textContent = btn.dataset.label;
      }, { signal: api.signal });
    });
  }
  if (id === "carousel") {
    const track = root.querySelector(".car-track");
    let index = 0;
    const count = track.children.length;
    root.querySelectorAll("[data-car]").forEach((btn) => {
      btn.addEventListener("click", () => {
        api.interact();
        index = (index + Number(btn.dataset.car) + count) % count;
        track.style.transform = `translateX(${-index * 100}%)`;
      }, { signal: api.signal });
    });
  }
  if (id === "expand-card") {
    const btn = root.querySelector(".open-more");
    const more = root.querySelector(".more");
    btn.addEventListener("click", () => {
      api.interact();
      const open = more.hidden;
      more.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }, { signal: api.signal });
  }
  if (id === "toggle-switch") {
    root.querySelector(".switch").addEventListener("click", (event) => {
      api.interact();
      const on = event.currentTarget.getAttribute("aria-pressed") !== "true";
      event.currentTarget.setAttribute("aria-pressed", on ? "true" : "false");
    }, { signal: api.signal });
  }
  if (id === "segmented-control") {
    root.querySelectorAll("[data-seg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        api.interact();
        root.querySelectorAll("[data-seg]").forEach((other) => other.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
      }, { signal: api.signal });
    });
  }
  if (id === "field-check") {
    const input = root.querySelector("input");
    const mark = root.querySelector(".tick-svg");
    input.addEventListener("input", () => {
      api.interact();
      mark.classList.toggle("is-on", input.value.trim().length > 2);
    }, { signal: api.signal });
  }
  if (id === "dot-follower" || id === "hover-ring" || id === "spotlight" || id === "trail-fade") bindCursor(id, api);
}

function teardown() {
  if (watchTimer) clearTimeout(watchTimer);
  watchTimer = 0;
  if (cueFrame) cancelAnimationFrame(cueFrame);
  cueFrame = 0;
  abort?.abort();
  abort = null;
  if (gsapCtx) {
    gsapCtx.revert();
    gsapCtx = null;
  }
  viewport.className = "viewport";
  viewport.scrollTop = 0;
  cursorLayer.hidden = true;
  cursorLayer.replaceChildren();
  scene.classList.remove("is-fill");
  scene.replaceChildren();
}

function mount(feature) {
  teardown();
  abort = new AbortController();
  const api = { signal: abort.signal, reduced, interact };
  scene.classList.toggle("is-fill", feature.fill);
  scene.innerHTML = htmlFor(feature);
  scene.dataset.fx = feature.id;
  const run = () => {
    try { bindScene(feature, scene, viewport, api); }
    catch (err) { console.error(feature.id, err); }
  };
  if (window.gsap) gsapCtx = window.gsap.context(run, scene);
  else run();
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  viewport.scrollTop = 0;
  replayBtn.hidden = !feature.replay;
  cue.classList.remove("is-gone");
  const applyCue = () => {
    const label = cueText(feature.cue);
    cueLabel.textContent = label;
    cue.dataset.show = label;
  };
  applyCue();
  cueFrame = requestAnimationFrame(applyCue);
  if (feature.cue === "Scroll") viewport.addEventListener("scroll", interact, { signal: api.signal, passive: true });
  else if (feature.cue === "Hover") {
    viewport.addEventListener("pointerenter", interact, { signal: api.signal });
    viewport.addEventListener("pointerdown", interact, { signal: api.signal });
  } else if (feature.cue === "Click" || feature.cue === "Drag") viewport.addEventListener("pointerdown", interact, { signal: api.signal });
  else if (feature.cue === "Type") viewport.addEventListener("input", interact, { signal: api.signal });
  if (feature.cue === "Watch") watchTimer = setTimeout(interact, reduced ? 500 : 1300);
}

function renderPanel() {
  panelList.innerHTML = categories.map(([id, label]) => {
    const items = features.filter((feature) => feature.cat === id).map((feature) => (
      `<li><button type="button" class="feat-btn" id="${feature.id}" data-id="${feature.id}" data-name="${esc(feature.name)}" data-desc="${esc(feature.desc)}"><span class="tick" aria-hidden="true"></span>${esc(feature.name)}</button></li>`
    )).join("");
    return `<details class="cat" data-cat="${id}" data-label="${esc(label)}" open><summary>${esc(label)}</summary><ul class="feat-list">${items}</ul></details>`;
  }).join("");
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

function paintOrder() {
  const list = read();
  const ids = new Set(list.map((item) => item.id));
  document.querySelectorAll(".feat-btn").forEach((btn) => btn.classList.toggle("is-picked", ids.has(btn.dataset.id)));
  const on = ids.has(currentId);
  orderToggle.setAttribute("aria-pressed", on ? "true" : "false");
  orderToggle.textContent = on ? "Selected for My Order" : "Select for My Order";
  orderToggle.classList.toggle("secondary", !on);
  renderBar(list);
}

function show(id, options = {}) {
  const feature = byId[id] || features[0];
  currentId = feature.id;
  if (options.updateHash !== false && location.hash !== `#${feature.id}`) {
    history.replaceState(null, "", `#${feature.id}`);
  }
  document.querySelectorAll(".feat-btn").forEach((btn) => {
    if (btn.dataset.id === feature.id) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });
  const button = document.getElementById(feature.id);
  const group = button?.closest(".cat");
  if (group) group.open = true;
  if (options.scrollList !== false) button?.scrollIntoView({ block: "nearest" });
  showName.textContent = feature.name;
  showDesc.textContent = feature.desc;
  pickerName.textContent = feature.name;
  pickerCat.textContent = catLabel[feature.cat];
  fakeUrl.textContent = `northline.demo/${feature.id}`;
  document.title = `${feature.name} · Features · Life Root`;
  paintOrder();
  mount(feature);
  if (options.closeSheet) closeSheet();
}

function step(dir) {
  const index = features.findIndex((feature) => feature.id === currentId);
  const next = features[(index + dir + features.length) % features.length];
  show(next.id);
}

function openSheet() {
  if (!narrow.matches) return;
  panel.classList.add("is-open");
  backdrop.hidden = false;
  picker.setAttribute("aria-expanded", "true");
  search.focus();
}

function closeSheet() {
  panel.classList.remove("is-open");
  backdrop.hidden = true;
  picker.setAttribute("aria-expanded", "false");
}

function applySearch() {
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll(".cat").forEach((group) => {
    let any = false;
    group.querySelectorAll(".feat-btn").forEach((btn) => {
      const blob = `${btn.dataset.name} ${btn.dataset.desc} ${group.dataset.label}`.toLowerCase();
      const match = !query || blob.includes(query);
      btn.parentElement.hidden = !match;
      if (match) { any = true; shown += 1; }
    });
    group.hidden = !any;
    if (query && any) group.open = true;
  });
  empty.hidden = shown !== 0;
}

document.querySelectorAll(".section-menu").forEach((menu) => {
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.open = false;
  });
});

renderPanel();
search.addEventListener("input", applySearch);
panel.addEventListener("click", (event) => {
  const btn = event.target.closest(".feat-btn");
  if (!btn) return;
  show(btn.dataset.id, { closeSheet: true });
});
orderToggle.addEventListener("click", () => {
  const feature = byId[currentId];
  if (!feature) return;
  const list = read();
  const has = list.some((item) => item.id === feature.id);
  write(has ? list.filter((item) => item.id !== feature.id) : list.concat({ id: feature.id, name: feature.name }));
});
document.getElementById("prev-feature").addEventListener("click", () => step(-1));
document.getElementById("next-feature").addEventListener("click", () => step(1));
replayBtn.addEventListener("click", () => { if (byId[currentId]) show(currentId, { scrollList: false, updateHash: false }); });
picker.addEventListener("click", openSheet);
document.getElementById("sheet-close").addEventListener("click", closeSheet);
backdrop.addEventListener("click", closeSheet);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { closeSheet(); return; }
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const target = event.target;
  if (target && target.closest && target.closest("input, textarea, select, .mini")) return;
  event.preventDefault();
  step(event.key === "ArrowDown" ? 1 : -1);
});
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (byId[id] && id !== currentId) show(id, { updateHash: false });
});
narrow.addEventListener("change", () => {
  const feature = byId[currentId];
  if (!feature || cue.classList.contains("is-gone")) return;
  const label = cueText(feature.cue);
  cueLabel.textContent = label;
  cue.dataset.show = label;
});
new ResizeObserver(() => {
  slot.style.setProperty("--slot-h", `${slot.clientHeight}px`);
}).observe(slot);

const fromHash = location.hash.slice(1);
show(byId[fromHash] ? fromHash : features[0].id);
