const KEY = "lr-features";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const gsap = window.gsap;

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
  ["crossfade", "Crossfade", "page", "Watch", "One screen fades into the next, often used when moving between two pages."],
  ["slide-over", "Slide Over", "page", "Watch", "A new screen slides in from the side, often used to open the next page."],
  ["rise-in", "Rise In", "page", "Watch", "Content rises into place, often used when a new page appears."],
  ["scale-in", "Scale In", "page", "Watch", "A panel grows to full size, often used when a page or a dialog opens."],
  ["wipe", "Wipe", "page", "Watch", "A reveal sweeps across the screen, often used to pass from one page to another."],
  ["shared-move", "Shared Move", "page", "Watch", "An element travels to its next spot, often used when a mark is shared by two pages."],
  ["fade-up", "Fade Up", "scroll", "Scroll", "Text and images gently rise into place as the visitor scrolls down to them."],
  ["parallax-shift", "Parallax Shift", "scroll", "Scroll", "Layers move at different speeds while scrolling, often used behind a hero."],
  ["sticky-stack", "Sticky Stack", "scroll", "Scroll", "Cards stack on top of each other as you scroll, often used for a short list of points."],
  ["progress-line", "Progress Line", "scroll", "Scroll", "A line fills as you move down the page, often used to show how far you have read."],
  ["reveal-mask", "Reveal Mask", "scroll", "Scroll", "A mask opens over the words as they enter, often used on a headline."],
  ["snap-panels", "Snap Panels", "scroll", "Scroll", "Sections settle into place one at a time, often used for full-height story panels."],
  ["horizontal-drift", "Horizontal Drift", "scroll", "Scroll", "A row glides sideways as you scroll down, often used for a strip of images."],
  ["scale-on-scroll", "Scale on Scroll", "scroll", "Scroll", "A block grows as it enters the page, often used on a large image."],
  ["word-rise", "Word Rise", "text", "Watch", "Words arrive one after another, often used on a headline."],
  ["letter-spacing", "Letter Spacing", "text", "Watch", "Letters relax from wide spacing into a natural width, often used on a title."],
  ["gradient-text", "Gradient Text", "text", "Watch", "Color moves through the letters, often used on a short heading."],
  ["underline-draw", "Underline Draw", "text", "Watch", "A line draws itself under a word, often used to emphasize a title."],
  ["typewriter", "Typewriter", "text", "Watch", "Letters appear in a steady beat, often used for a short welcome line."],
  ["highlight-sweep", "Highlight Sweep", "text", "Watch", "A marker sweeps across a phrase, often used to stress one idea."],
  ["scramble-settle", "Scramble Settle", "text", "Watch", "Letters shuffle, then settle into the real word, often used on a name."],
  ["fill-sweep", "Fill Sweep", "hover", "Hover/Tap", "Color fills the button from the left when you hover or tap, often used on a main button."],
  ["lift", "Lift", "hover", "Hover/Tap", "A card rises under the pointer or finger, often used on a grid of choices."],
  ["outline-draw", "Outline Draw", "hover", "Hover/Tap", "The border draws itself when you hover or tap, often used on a quiet button."],
  ["icon-slide", "Icon Slide", "hover", "Hover/Tap", "An arrow nudges to the side when you hover or tap, often used on a next control."],
  ["press", "Press", "hover", "Hover/Tap", "The control sinks when pressed, often used to show that a tap landed."],
  ["soft-glow", "Soft Glow", "hover", "Watch", "A quiet glow pulses around a shape, often used to draw the eye to one spot."],
  ["ken-burns", "Ken Burns", "image", "Watch", "A slow zoom moves across a frame, often used on a large photo."],
  ["zoom-frame", "Zoom Frame", "image", "Hover/Tap", "The frame zooms in when you hover or tap, often used on a gallery image."],
  ["caption-rise", "Caption Rise", "image", "Hover/Tap", "A caption slides up over the frame when you hover or tap, often used on a photo."],
  ["before-and-after", "Before and After", "image", "Click", "Drag across the frame to compare two views, often used to show a change."],
  ["grid-shuffle", "Grid Shuffle", "image", "Watch", "Tiles settle into a grid, often used when a set of images first appears."],
  ["lightbox-frame", "Lightbox Frame", "image", "Click", "A closer view opens over the page when you click or tap, often used on a gallery."],
  ["sticky-bar", "Sticky Bar", "layout", "Scroll", "A bar stays put while the content moves, often used for a page menu."],
  ["off-canvas", "Off Canvas", "layout", "Click", "A side panel opens on click or tap, often used for a phone menu."],
  ["mega-menu", "Mega Menu", "layout", "Click", "A wide panel of choices opens on click or tap, often used in a large menu."],
  ["scroll-spy", "Scroll Spy", "layout", "Scroll", "A marker follows the section in view, often used beside a long page."],
  ["back-to-top", "Back to Top", "layout", "Scroll", "A shortcut returns to the start after you scroll down, often used on long pages."],
  ["split-panel", "Split Panel", "layout", "Watch", "Two halves open from the center, often used to introduce a page."],
  ["soft-gradient", "Soft Gradient", "backgrounds", "Watch", "A gentle wash of color shifts slowly, often used behind a hero."],
  ["parallax-band", "Parallax Band", "backgrounds", "Scroll", "A band shifts as the page moves, often used as a divider."],
  ["floating-particles", "Floating Particles", "backgrounds", "Watch", "Small dots drift upward, often used as a light background texture."],
  ["noise-grain", "Noise Grain", "backgrounds", "Watch", "A fine grain sits over the color, often used to soften a flat background."],
  ["blob-drift", "Blob Drift", "backgrounds", "Watch", "A soft shape slowly changes, often used as a decorative background."],
  ["mesh-glow", "Mesh Glow", "backgrounds", "Watch", "Several lights blend and move, often used behind a heading."],
  ["flip-card", "Flip Card", "cards", "Click", "Click or tap to turn the card over, often used to reveal a second detail."],
  ["tilt-card", "Tilt Card", "cards", "Hover/Tap", "The card leans with the pointer or finger, often used on a featured item."],
  ["accordion", "Accordion", "cards", "Click", "A section opens and closes on click or tap, often used for a list of questions."],
  ["tabs", "Tabs", "cards", "Click", "Switch between short panels on click or tap, often used to group related notes."],
  ["carousel", "Carousel", "cards", "Click", "Step through a row of panels on click or tap, often used for a few highlights."],
  ["marquee", "Marquee", "cards", "Watch", "A line of text travels across, often used for a repeating notice."],
  ["stacked-cards", "Stacked Cards", "cards", "Scroll", "Cards stack as you move through them, often used for a short set of points."],
  ["expand-card", "Expand Card", "cards", "Click", "A card opens for more on click or tap, often used when a preview leads to detail."],
  ["spinner", "Spinner", "loading", "Watch", "A ring turns while work finishes, often used during a short wait."],
  ["skeleton", "Skeleton", "loading", "Watch", "Soft lines shimmer while content loads, often used before text appears."],
  ["check-pop", "Check Pop", "loading", "Watch", "A check mark confirms the action, often used after something is saved."],
  ["progress-ring", "Progress Ring", "loading", "Watch", "A ring fills toward done, often used to show a task finishing."],
  ["toast", "Toast", "loading", "Watch", "A short note slides into view, often used for a brief confirmation."],
  ["pulse-dot", "Pulse Dot", "loading", "Watch", "A dot pulses to show life, often used for a live status."],
  ["floating-label", "Floating Label", "forms", "Click", "The label lifts when you type, often used on a text field."],
  ["toggle-switch", "Toggle Switch", "forms", "Click", "Click or tap to turn a setting on or off, often used for a yes-or-no choice."],
  ["segmented-control", "Segmented Control", "forms", "Click", "Choose one of a few options, often used for a small set of modes."],
  ["range-slider", "Range Slider", "forms", "Click", "Drag to set a level, often used for a number you can tune."],
  ["field-check", "Field Check", "forms", "Click", "A check appears when a field is ready, often used beside a completed input."],
  ["count-up", "Count Up", "data", "Watch", "A number climbs to its total, often used for a simple statistic."],
  ["bar-grow", "Bar Grow", "data", "Watch", "Bars rise to their values, often used for a small comparison."],
  ["donut-chart", "Donut Chart", "data", "Watch", "A ring shows a share of the whole, often used for one percentage."],
  ["stat-tick", "Stat Tick", "data", "Watch", "A figure steps up to the latest value, often used for a live count."],
  ["dot-follower", "Dot Follower", "cursor", "Hover/Tap", "A dot follows the pointer or finger, often used as a custom cursor."],
  ["hover-ring", "Hover Ring", "cursor", "Hover/Tap", "A ring rests around the pointer or finger, often used to mark the cursor."],
  ["spotlight", "Spotlight", "cursor", "Hover/Tap", "Light follows where you point, often used over a darker area."],
  ["trail-fade", "Trail Fade", "cursor", "Hover/Tap", "A short trail follows along, often used as a softer custom cursor."],
].map(([id, name, cat, cue, desc]) => ({ id, name, cat, cue, desc, auto: cue === "Watch" || cue === "Scroll" }));

const jobs = new Set();
let tickerOn = false;
function ensureTicker() {
  if (tickerOn) return;
  tickerOn = true;
  const step = () => jobs.forEach((fn) => fn());
  if (gsap) gsap.ticker.add(step);
  else setInterval(step, 32);
}

function loop(target, vars) {
  if (!gsap || reduced) return () => {};
  const tween = gsap.to(target, Object.assign({ duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" }, vars));
  return () => tween.kill();
}

function autoScroll(el, onMove) {
  if (reduced) return () => {};
  let dir = 1;
  const job = () => {
    const max = el.scrollHeight - el.clientHeight;
    if (max < 4) return;
    const next = el.scrollTop + dir * 1.15;
    if (next >= max) dir = -1;
    else if (next <= 0) dir = 1;
    el.scrollTop = Math.min(max, Math.max(0, next));
    if (onMove) onMove(el.scrollTop / max);
  };
  jobs.add(job);
  ensureTicker();
  return () => jobs.delete(job);
}

function scroller(inner) {
  return `<div class="scroller">${inner}</div>`;
}

function htmlFor(item) {
  const id = item.id;
  const panes = `<div class="panes"><span class="pane a"></span><span class="pane b"></span></div>`;
  if (id === "crossfade" || id === "slide-over" || id === "rise-in" || id === "scale-in" || id === "wipe") return panes;
  if (id === "shared-move") return `<div class="slots"><i class="slot"></i><i class="slot"></i></div><span class="token"></span>`;
  if (id === "fade-up" || id === "reveal-mask" || id === "scale-on-scroll") {
    return scroller(`<div class="block mover">One</div><div class="block mover">Two</div><div class="block mover">Three</div><div class="block mover">Four</div>`);
  }
  if (id === "parallax-shift") return scroller(`<div class="block" style="height:48px;background:#c5d5c2">Far</div><div class="block near">Near</div><div class="block">More</div><div class="block">End</div>`);
  if (id === "sticky-stack" || id === "stacked-cards") return scroller(`<article class="stack-card">One</article><article class="stack-card">Two</article><article class="stack-card">Three</article><div class="block">End</div>`);
  if (id === "progress-line") return `<div class="track"><i></i></div>` + scroller(`<div class="block">Start</div><div class="block">Middle</div><div class="block">End</div>`);
  if (id === "snap-panels") return scroller(`<div class="snap-piece">First</div><div class="snap-piece alt">Second</div><div class="snap-piece">Third</div>`);
  if (id === "horizontal-drift") return scroller(`<div class="drift"><i></i><i></i><i></i><i></i><i></i></div><div class="block">Keep going</div>`);
  if (id === "word-rise") return `<div class="center"><span class="words"><span class="word">One</span><span class="word">Two</span><span class="word">Three</span></span></div>`;
  if (id === "letter-spacing") return `<div class="center"><span class="words track-word">Spacing</span></div>`;
  if (id === "gradient-text") return `<div class="center"><span class="gtext">Gradient</span></div>`;
  if (id === "underline-draw") return `<div class="center"><span class="uline">Underline</span></div>`;
  if (id === "typewriter") return `<div class="center"><span class="words typed">Hello there</span></div>`;
  if (id === "highlight-sweep") return `<div class="center"><span class="mark">Highlight</span></div>`;
  if (id === "scramble-settle") return `<div class="center"><span class="words scramble">SETTLE</span></div>`;
  if (id === "fill-sweep") return `<div class="center"><button type="button" class="btnx"><span class="wash"></span><span>Button</span></button></div>`;
  if (id === "press" || id === "icon-slide") return `<div class="center"><button type="button" class="btnx"><span>Next</span>${id === "icon-slide" ? "<i>→</i>" : ""}</button></div>`;
  if (id === "outline-draw") return `<div class="center"><button type="button" class="btnx draw"><span>Open</span></button></div>`;
  if (id === "lift" || id === "soft-glow" || id === "tilt-card") return `<div class="center"><article class="cardx">Card</article></div>`;
  if (id === "ken-burns" || id === "zoom-frame") return `<div class="frame"></div>`;
  if (id === "caption-rise") return `<div class="frame"><span class="cap">Caption</span></div>`;
  if (id === "before-and-after") return `<div class="ba" style="--pos:55%"><span class="a"></span><span class="b"></span></div>`;
  if (id === "grid-shuffle") return `<div class="cells"><i class="cell"></i><i class="cell"></i><i class="cell"></i><i class="cell"></i></div>`;
  if (id === "lightbox-frame") return `<div class="center"><button type="button" class="mini-btn open-light">View</button></div><div class="light">Closer look</div>`;
  if (id === "sticky-bar") return scroller(`<div class="sticky-mini">Menu</div><div class="block">One</div><div class="block">Two</div><div class="block">Three</div>`);
  if (id === "off-canvas") return `<div class="center"><button type="button" class="mini-btn open-draw">Menu</button></div><div class="drawer"><strong>Menu</strong><span>Work</span><span>Visit</span></div>`;
  if (id === "mega-menu") return `<div class="center"><button type="button" class="mini-btn open-mega">Menu</button></div><div class="mega"><i></i><i></i><i></i><i></i></div>`;
  if (id === "scroll-spy") return scroller(`<p class="spy">First</p><p class="spy">Second</p><p class="spy">Third</p><p class="spy">Fourth</p>`);
  if (id === "back-to-top") return scroller(`<div class="block">Start</div><div class="block">Middle</div><div class="block">End</div>`) + `<button type="button" class="mini-btn totop" style="position:absolute;right:8px;bottom:8px">Top</button>`;
  if (id === "split-panel") return `<span class="half l"></span><span class="half r"></span>`;
  if (id === "soft-gradient" || id === "mesh-glow") return `<div class="washbg"></div>`;
  if (id === "parallax-band") return scroller(`<div class="block band">Band</div><div class="block">Under</div><div class="block">Lower</div>`);
  if (id === "floating-particles") return `<i class="bit" style="left:18%;top:62%"></i><i class="bit" style="left:40%;top:40%"></i><i class="bit" style="left:66%;top:58%"></i><i class="bit" style="left:80%;top:34%"></i>`;
  if (id === "noise-grain") return `<div class="grain"></div>`;
  if (id === "blob-drift") return `<div class="blob"></div>`;
  if (id === "flip-card") return `<div class="center"><button type="button" class="flip" aria-pressed="false"><span class="front">Front</span><span class="back">Back</span></button></div>`;
  if (id === "accordion") return `<div class="center"><div class="acc"><button type="button" data-acc aria-expanded="false">First</button><p hidden>A short note.</p><button type="button" data-acc aria-expanded="false">Second</button><p hidden>Another note.</p></div></div>`;
  if (id === "tabs") return `<div class="center" style="align-content:center"><div class="tab-row"><button type="button" data-tab data-label="Alpha" aria-selected="true">A</button><button type="button" data-tab data-label="Beta">B</button><button type="button" data-tab data-label="Gamma">C</button></div><p class="block tab-panel" style="width:86%">Alpha</p></div>`;
  if (id === "carousel") return `<div class="center" style="align-content:center"><div class="car-view"><div class="car-track"><div>One</div><div>Two</div><div>Three</div></div></div><div class="car-row"><button type="button" data-car="-1">Prev</button><button type="button" data-car="1">Next</button></div></div>`;
  if (id === "marquee") return `<div class="marquee"><span>Northline · Sample · Northline · Sample ·</span><span>Northline · Sample · Northline · Sample ·</span></div>`;
  if (id === "expand-card") return `<div class="center"><article class="cardx" style="height:auto;display:block;text-align:left;padding:0.6rem"><strong>Details</strong><p class="more" hidden style="margin:0.3rem 0 0">More of the same card.</p><button type="button" class="mini-btn more-btn" aria-expanded="false">Read</button></article></div>`;
  if (id === "spinner") return `<div class="center"><span class="spin"></span></div>`;
  if (id === "skeleton") return `<div class="center"><span class="skel"><i></i><i style="width:80%"></i><i style="width:55%"></i></span></div>`;
  if (id === "check-pop") return `<div class="center"><span class="pop"><svg viewBox="0 0 24 24"><path d="M5 12 l4 4 l10 -10" fill="none" stroke="#1f3a2e" stroke-width="2.5" stroke-linecap="round"></path></svg></span></div>`;
  if (id === "progress-ring" || id === "donut-chart") return `<div class="center"><svg class="donut" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="#d5ddd4" stroke-width="3"></circle><circle class="fg" cx="18" cy="18" r="15" fill="none" stroke="#1f3a2e" stroke-width="3" stroke-dasharray="80" stroke-dashoffset="20" stroke-linecap="round"></circle></svg></div>`;
  if (id === "toast") return `<div class="toast">Saved</div>`;
  if (id === "pulse-dot") return `<div class="center"><span class="pulse"></span></div>`;
  if (id === "floating-label") return `<div class="center"><label class="float"><input placeholder=" " aria-label="Name"><span>Name</span></label></div>`;
  if (id === "toggle-switch") return `<div class="center"><button type="button" class="switch" aria-pressed="false" aria-label="Toggle"><i></i></button></div>`;
  if (id === "segmented-control") return `<div class="center"><div class="seg"><button type="button" data-seg aria-pressed="true">Day</button><button type="button" data-seg>Week</button><button type="button" data-seg>Year</button></div></div>`;
  if (id === "range-slider") return `<div class="center"><input class="range" type="range" value="45" aria-label="Level"></div>`;
  if (id === "field-check") return `<div class="center"><label class="fcheck"><input aria-label="Sample field" placeholder="Type"><svg viewBox="0 0 24 24"><path d="M5 12 l4 4 l10 -10" fill="none" stroke="#1f3a2e" stroke-width="2.5"></path></svg></label></div>`;
  if (id === "count-up" || id === "stat-tick") return `<div class="center"><p class="stat" data-count="${id === "count-up" ? 128 : 24}">${id === "count-up" ? 128 : 24}</p></div>`;
  if (id === "bar-grow") return `<div class="center"><span class="bars"><i style="--h:70%"></i><i style="--h:45%"></i><i style="--h:88%"></i></span></div>`;
  if (id === "dot-follower") return `<span class="dot"></span>`;
  if (id === "hover-ring") return `<span class="ring"></span>`;
  if (id === "spotlight") return `<div class="spot"></div>`;
  if (id === "trail-fade") return `<span class="dot"></span><span class="dot"></span><span class="dot"></span>`;
  return `<div class="pane a"></div>`;
}

function bind(item, stage) {
  const id = item.id;
  const kills = [];
  const add = (fn) => { if (fn) kills.push(fn); };
  const q = (sel) => stage.querySelector(sel);

  if (id === "crossfade") add(loop(q(".pane.b"), { opacity: 0.25, duration: 1.3 }));
  if (id === "slide-over") add(loop(q(".pane.b"), { xPercent: 70, duration: 1.2 }));
  if (id === "rise-in") add(loop(q(".pane.b"), { y: 36, duration: 1.1 }));
  if (id === "scale-in") add(loop(q(".pane.b"), { scale: 0.72, duration: 1.1 }));
  if (id === "wipe") add(loop(q(".pane.b"), { clipPath: "inset(0 70% 0 0)", duration: 1.2 }));
  if (id === "shared-move") add(loop(q(".token"), { x: 90, duration: 1.2 }));
  if (["fade-up", "reveal-mask", "scale-on-scroll", "parallax-shift", "sticky-stack", "stacked-cards", "progress-line", "snap-panels", "horizontal-drift", "sticky-bar", "scroll-spy", "back-to-top", "parallax-band"].includes(id)) {
    const box = q(".scroller");
    add(autoScroll(box, (p) => {
      if (id === "progress-line") {
        const fill = q(".track i");
        if (fill) fill.style.width = `${20 + p * 80}%`;
      }
      if (id === "fade-up" || id === "reveal-mask") {
        stage.querySelectorAll(".mover").forEach((el, index) => {
          el.style.transform = `translateY(${Math.max(0, 18 - p * 40 - index * 4)}px)`;
        });
      }
      if (id === "scale-on-scroll") {
        const el = q(".mover");
        if (el) el.style.transform = `scale(${0.82 + p * 0.18})`;
      }
      if (id === "parallax-shift") {
        const near = q(".near");
        if (near) near.style.transform = `translateY(${p * 24}px)`;
      }
      if (id === "horizontal-drift" || id === "parallax-band") {
        const row = q(".drift, .band");
        if (row) row.style.transform = `translateX(${-p * 80}px)`;
      }
      if (id === "scroll-spy") {
        const bits = [...stage.querySelectorAll(".spy")];
        const index = Math.min(bits.length - 1, Math.floor(p * bits.length));
        bits.forEach((bit, n) => { bit.style.background = n === index ? "#1f3a2e" : "#fffdf9"; });
      }
    }));
    const top = q(".totop");
    if (top) top.addEventListener("click", () => { box.scrollTop = 0; });
  }
  if (id === "word-rise") add(loop(q(".words"), { y: 10, duration: 0.9 }));
  if (id === "letter-spacing") add(loop(q(".track-word"), { letterSpacing: "0.28em", duration: 1.2 }));
  if (id === "gradient-text") add(loop(q(".gtext"), { backgroundPosition: "0% 50%", duration: 1.6 }));
  if (id === "underline-draw") add(loop(q(".uline"), { borderBottomWidth: "1px", duration: 0.8 }));
  if (id === "typewriter") {
    const el = q(".typed");
    const full = el.textContent;
    let n = 1;
    let timer = 0;
    if (!reduced) {
      timer = setInterval(() => {
        n = n >= full.length ? 1 : n + 1;
        el.textContent = full.slice(0, n);
      }, 140);
    }
    add(() => clearInterval(timer));
  }
  if (id === "highlight-sweep") add(loop(q(".mark"), { backgroundSize: "20% 0.45em", duration: 1 }));
  if (id === "scramble-settle") {
    const el = q(".scramble");
    const finalText = "SETTLE";
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let frame = 0;
    let timer = 0;
    if (!reduced) {
      timer = setInterval(() => {
        frame = (frame + 1) % 28;
        el.textContent = [...finalText].map((ch, i) => (frame > i + 8 ? ch : alphabet[(frame + i) % 26])).join("");
      }, 80);
    }
    add(() => clearInterval(timer));
  }
  if (id === "fill-sweep") add(hoverLoop(stage, q(".wash"), { scaleX: 1 }, { scaleX: 0.15 }));
  if (id === "lift" || id === "tilt-card") add(hoverLoop(stage, q(".cardx"), { y: -8 }, { y: 0 }));
  if (id === "press") add(hoverLoop(stage, q(".btnx"), { scale: 0.94 }, { scale: 1 }));
  if (id === "icon-slide") add(hoverLoop(stage, q("i"), { x: 6 }, { x: 0 }));
  if (id === "outline-draw") add(hoverLoop(stage, q(".draw"), { boxShadow: "inset 0 0 0 3px #1f3a2e" }, { boxShadow: "inset 0 0 0 1.5px #1f3a2e" }));
  if (id === "soft-glow") add(loop(q(".cardx"), { boxShadow: "0 0 0 10px rgba(31,58,46,0.18)", duration: 1 }));
  if (id === "ken-burns") add(loop(q(".frame"), { scale: 1.12, duration: 2.4 }));
  if (id === "zoom-frame") add(hoverLoop(stage, q(".frame"), { scale: 1.08 }, { scale: 1 }));
  if (id === "caption-rise") add(hoverLoop(stage, q(".cap"), { y: 0 }, { y: 18 }));
  if (id === "before-and-after") {
    const ba = q(".ba");
    const move = (clientX) => {
      const rect = ba.getBoundingClientRect();
      const p = Math.min(90, Math.max(10, ((clientX - rect.left) / rect.width) * 100));
      ba.style.setProperty("--pos", `${p}%`);
    };
    ba.addEventListener("pointerdown", (event) => { ba.setPointerCapture?.(event.pointerId); move(event.clientX); });
    ba.addEventListener("pointermove", (event) => { if (event.buttons || event.pointerType === "touch") move(event.clientX); });
  }
  if (id === "grid-shuffle") add(loop(stage.querySelectorAll(".cell"), { y: 8, stagger: 0.08, duration: 0.7 }));
  if (id === "lightbox-frame") q(".open-light").addEventListener("click", () => q(".light").classList.toggle("is-open"));
  if (id === "off-canvas") q(".open-draw").addEventListener("click", () => q(".drawer").classList.toggle("is-open"));
  if (id === "mega-menu") q(".open-mega").addEventListener("click", () => q(".mega").classList.toggle("is-open"));
  if (id === "split-panel") {
    add(loop(q(".l"), { x: -10, duration: 1 }));
    add(loop(q(".r"), { x: 10, duration: 1 }));
  }
  if (id === "soft-gradient" || id === "mesh-glow") add(loop(q(".washbg"), { backgroundPosition: "100% 50%", duration: 2.2 }));
  if (id === "floating-particles") stage.querySelectorAll(".bit").forEach((bit, index) => add(loop(bit, { y: -14, duration: 1.1 + index * 0.15 })));
  if (id === "noise-grain") add(loop(q(".grain"), { backgroundPosition: "6px 4px", duration: 0.4 }));
  if (id === "blob-drift") add(loop(q(".blob"), { borderRadius: "60% 40% 45% 55%", duration: 1.6 }));
  if (id === "flip-card") q(".flip").addEventListener("click", (event) => {
    const on = event.currentTarget.classList.toggle("is-flipped");
    event.currentTarget.setAttribute("aria-pressed", on ? "true" : "false");
  });
  if (id === "accordion") stage.querySelectorAll("[data-acc]").forEach((btn) => btn.addEventListener("click", () => {
    const panel = btn.nextElementSibling;
    const open = panel.hidden;
    stage.querySelectorAll("[data-acc]").forEach((other) => { other.setAttribute("aria-expanded", "false"); other.nextElementSibling.hidden = true; });
    if (open) { panel.hidden = false; btn.setAttribute("aria-expanded", "true"); }
  }));
  if (id === "tabs") stage.querySelectorAll("[data-tab]").forEach((btn) => btn.addEventListener("click", () => {
    stage.querySelectorAll("[data-tab]").forEach((other) => other.setAttribute("aria-selected", "false"));
    btn.setAttribute("aria-selected", "true");
    q(".tab-panel").textContent = btn.dataset.label;
  }));
  if (id === "carousel") {
    const track = q(".car-track");
    let index = 0;
    stage.querySelectorAll("[data-car]").forEach((btn) => btn.addEventListener("click", () => {
      index = (index + Number(btn.dataset.car) + 3) % 3;
      track.style.transform = `translateX(${-index * 100}%)`;
    }));
  }
  if (id === "marquee") add(loop(q(".marquee"), { x: -80, duration: 2, ease: "none", yoyo: false, repeat: -1 }));
  if (id === "expand-card") q(".more-btn").addEventListener("click", (event) => {
    const more = q(".more");
    const open = more.hidden;
    more.hidden = !open;
    event.currentTarget.setAttribute("aria-expanded", open ? "true" : "false");
  });
  if (id === "spinner") add(loop(q(".spin"), { rotation: 360, duration: 0.8, repeat: -1, yoyo: false, ease: "none" }));
  if (id === "skeleton") add(loop(stage.querySelectorAll(".skel i"), { opacity: 0.45, stagger: 0.1, duration: 0.7 }));
  if (id === "check-pop") add(loop(q(".pop"), { scale: 1.12, duration: 0.6 }));
  if (id === "progress-ring" || id === "donut-chart") add(loop(q(".fg"), { strokeDashoffset: 50, duration: 1.2 }));
  if (id === "toast") add(loop(q(".toast"), { y: -8, duration: 0.8 }));
  if (id === "pulse-dot") add(loop(q(".pulse"), { scale: 1.45, duration: 0.7 }));
  if (id === "toggle-switch") q(".switch").addEventListener("click", (event) => {
    const on = event.currentTarget.getAttribute("aria-pressed") !== "true";
    event.currentTarget.setAttribute("aria-pressed", on ? "true" : "false");
  });
  if (id === "segmented-control") stage.querySelectorAll("[data-seg]").forEach((btn) => btn.addEventListener("click", () => {
    stage.querySelectorAll("[data-seg]").forEach((other) => other.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
  }));
  if (id === "field-check") q("input").addEventListener("input", (event) => {
    q("svg").classList.toggle("is-on", event.target.value.trim().length > 1);
  });
  if (id === "count-up" || id === "stat-tick") {
    const el = q(".stat");
    const end = Number(el.dataset.count);
    const state = { n: end };
    if (gsap && !reduced) {
      const tween = gsap.fromTo(state, { n: Math.round(end * 0.2) }, {
        n: end, duration: 1.2, repeat: -1, yoyo: true, ease: "power1.inOut",
        onUpdate: () => { el.textContent = String(Math.round(state.n)); },
      });
      add(() => tween.kill());
    }
  }
  if (id === "bar-grow") add(loop(stage.querySelectorAll(".bars i"), { scaleY: 1, stagger: 0.08, duration: 0.8 }));
  if (id === "dot-follower" || id === "hover-ring" || id === "spotlight" || id === "trail-fade") {
    const move = (event) => {
      const rect = stage.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const spot = q(".spot");
      if (spot) { spot.style.setProperty("--x", `${x}px`); spot.style.setProperty("--y", `${y}px`); }
      stage.querySelectorAll(".dot, .ring").forEach((el, index) => {
        el.style.left = `${x - index * 10}px`;
        el.style.top = `${y}px`;
        el.style.transform = "translate(-50%, -50%)";
      });
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", move);
  }
  return () => kills.forEach((fn) => fn());
}

function hoverLoop(stage, el, on, off) {
  if (!el || !gsap) return () => {};
  const play = () => gsap.to(el, Object.assign({ duration: 0.3, overwrite: "auto" }, on));
  const back = () => gsap.to(el, Object.assign({ duration: 0.3, overwrite: "auto" }, off));
  stage.addEventListener("pointerenter", play);
  stage.addEventListener("pointerleave", back);
  stage.addEventListener("pointerdown", () => { play(); setTimeout(back, 1200); });
  return () => gsap.killTweensOf(el);
}

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data) ? data.filter((item) => item && item.id && item.name) : [];
  } catch (e) {
    return [];
  }
}

function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  paint(list);
}

function paint(list) {
  const ids = new Set(list.map((item) => item.id));
  document.querySelectorAll(".tile").forEach((tile) => {
    const on = ids.has(tile.dataset.id);
    const btn = tile.querySelector(".pick");
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.textContent = on ? "Selected" : "Select for My Order";
    btn.classList.toggle("secondary", !on);
  });
  const n = list.length;
  document.getElementById("sel-count").textContent = n === 1 ? "1 Feature Selected" : `${n} Features Selected`;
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

function render() {
  const root = document.getElementById("catalog");
  root.innerHTML = categories.map(([id, label]) => {
    const cards = features.filter((item) => item.cat === id).map((item) => `
      <article class="tile" id="${item.id}" data-id="${item.id}" data-name="${item.name}" data-desc="${item.desc.replace(/"/g, "&quot;")}">
        <div class="stage" data-demo>
          <div class="play">${htmlFor(item)}</div>
          <span class="act">${item.cue}</span>
          ${item.auto ? `<button type="button" class="replay">Replay</button>` : ""}
        </div>
        <h3>${item.name}</h3>
        <p class="blurb">${item.desc}</p>
        <button type="button" class="btn secondary pick" aria-pressed="false">Select for My Order</button>
      </article>`).join("");
    return `<section class="cat" data-cat="${id}" data-label="${label}"><h2>${label}</h2><div class="grid">${cards}</div></section>`;
  }).join("");
}

function bootCard(tile) {
  const item = features.find((entry) => entry.id === tile.dataset.id);
  if (tile._stop) tile._stop();
  tile.querySelector(".play").innerHTML = htmlFor(item);
  try { tile._stop = bind(item, tile.querySelector(".stage")); }
  catch (err) { console.error(item.id, err); tile._stop = function () {}; }
}

function startVisible(tile) {
  if (tile._started) return;
  tile._started = true;
  bootCard(tile);
}

render();
document.querySelectorAll(".section-menu").forEach((menu) => {
  menu.addEventListener("click", (event) => { if (event.target.closest("a")) menu.open = false; });
});
document.getElementById("catalog").addEventListener("click", (event) => {
  const pick = event.target.closest(".pick");
  const replay = event.target.closest(".replay");
  const tile = event.target.closest(".tile");
  if (!tile) return;
  if (replay) { tile._started = true; bootCard(tile); return; }
  if (!pick) return;
  const item = features.find((entry) => entry.id === tile.dataset.id);
  const list = read();
  const has = list.some((entry) => entry.id === item.id);
  write(has ? list.filter((entry) => entry.id !== item.id) : list.concat({ id: item.id, name: item.name }));
});

const seen = new IntersectionObserver((entries) => {
  entries.forEach((entry) => { if (entry.isIntersecting) startVisible(entry.target); });
}, { rootMargin: "80px" });
document.querySelectorAll(".tile").forEach((tile) => seen.observe(tile));

document.getElementById("feature-search").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll(".cat").forEach((section) => {
    let any = false;
    section.querySelectorAll(".tile").forEach((tile) => {
      const blob = `${tile.dataset.name} ${tile.dataset.desc} ${section.dataset.label}`.toLowerCase();
      const match = !query || blob.includes(query);
      tile.hidden = !match;
      if (match) { any = true; shown += 1; }
    });
    section.hidden = !any;
  });
  document.getElementById("feature-empty").hidden = shown !== 0;
});

paint(read());
