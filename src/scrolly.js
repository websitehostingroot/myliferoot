/* scrolly-simple-3
   Scroll motion with GSAP ScrollTrigger.
   CSS view() timelines do not run on iOS Safari, so this file drives
   the movement from scroll position instead. Nothing is hidden in CSS:
   if these scripts fail, the page stays as written. prefers-reduced-motion
   is honored only when the visitor has actually turned that setting on. */
(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showReveals() {
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
  }

  if (reduced || !window.gsap || !window.ScrollTrigger) {
    showReveals();
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (ScrollTrigger.isTouch === 1) ScrollTrigger.normalizeScroll(true);

  const root = document.documentElement;
  root.classList.add("is-scrolly");
  showReveals();

  const narrow = () => window.matchMedia("(max-width: 700px)").matches;

  function splitWords(el) {
    if (!el || el.dataset.split === "yes") return el ? [...el.querySelectorAll(":scope > .w")] : [];
    const text = el.textContent;
    el.dataset.split = "yes";
    el.setAttribute("aria-label", text.trim());
    el.innerHTML = text.split(/(\s+)/).map((part) => {
      if (!part.trim()) return part;
      return `<span class="w">${part}</span>`;
    }).join("");
    return [...el.querySelectorAll(":scope > .w")];
  }

  function enter(targets, vars) {
    const list = gsap.utils.toArray(targets);
    if (!list.length) return;
    const rest = Object.assign({}, vars);
    delete rest.trigger;
    list.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      const onScreen = top < window.innerHeight * 0.92 && el.getBoundingClientRect().bottom > 0;
      gsap.from(el, Object.assign({
        y: 90,
        autoAlpha: 0,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: onScreen ? undefined : {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      }, rest, onScreen ? { scrollTrigger: undefined } : {}));
    });
  }

  function progressBar() {
    document.querySelectorAll(".scroll-progress").forEach((el) => el.remove());
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.append(bar);
    gsap.to(bar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        id: "progress",
        trigger: document.documentElement,
        start: 0,
        end: "bottom bottom",
        scrub: 0,
      },
    });
  }

  function home() {
    gsap.utils.toArray(".section-head, .work-card, .price-card, .policy-grid li, .faq, .form-card, .steps li").forEach((el) => {
      const box = el.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.95 && box.bottom > 0) return;
      gsap.from(el, {
        autoAlpha: 0,
        y: 10,
        duration: 0.32,
        ease: "power1.out",
        scrollTrigger: { trigger: el, start: "top 95%", toggleActions: "play none none none" },
      });
    });
  }

  function finch() {
    const hero = document.querySelector(".hero");
    const img = hero && hero.querySelector("img");
    const words = splitWords(hero && hero.querySelector("h1"));
    if (words.length) gsap.from(words, { y: 36, autoAlpha: 0, stagger: 0.04, duration: 0.45, ease: "power2.out" });
    if (img) {
      gsap.fromTo(img, { scale: 1.08 }, {
        scale: 1,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: { trigger: img, start: "top 95%", toggleActions: "play none none none" },
      });
    }
    gsap.utils.toArray("#menu .dish").forEach((dish, i) => {
      enter(dish, { trigger: dish, y: 40, x: (i % 2 ? 1 : -1) * Math.min(window.innerWidth * 0.55, 280), scale: 1 });
    });
    gsap.utils.toArray("#gallery-grid figure").forEach((fig) => {
      enter(fig, { trigger: fig, y: 0, scale: 1.12, clipPath: "inset(100% 0 0 0)" });
    });
  }

  function yards() {
    const frame = document.querySelector(".hero-frame");
    const img = frame && frame.querySelector("img");
    if (img) {
      gsap.fromTo(img, { yPercent: 6, scale: 1.08 }, {
        yPercent: 0,
        scale: 1,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: { trigger: frame, start: "top 90%", toggleActions: "play none none none" },
      });
    }
    const words = splitWords(document.querySelector(".hero-copy h1"));
    if (words.length) gsap.from(words, { y: 70, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" });
    gsap.utils.toArray("#service-grid .service").forEach((card, i) => {
      enter(card, { trigger: card, y: 130, x: (i % 2 ? 1 : -1) * Math.min(window.innerWidth * 0.4, 200), scale: 0.7 });
    });
    gsap.utils.toArray(".compare-card").forEach((card) => {
      enter(card, { trigger: card, y: 80, scale: 1.08, clipPath: "inset(0 0 100% 0)" });
    });
  }

  function halden() {
    const words = splitWords(document.querySelector(".mast h1"));
    if (words.length) gsap.from(words, { y: 70, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" });
    gsap.from(".rule", {
      scaleX: 0,
      transformOrigin: "left center",
      duration: 0.45,
      ease: "power2.out",
      scrollTrigger: { trigger: ".rule", start: "top 90%", toggleActions: "play none none none" },
    });
    gsap.utils.toArray("#listings .listing").forEach((card, i) => {
      enter(card, {
        trigger: card,
        y: 170,
        scale: 0.78,
        rotation: narrow() ? 0 : (i % 2 ? 4 : -4),
      });
    });
  }

  function rowe() {
    const words = splitWords(document.querySelector(".mast h1"));
    if (words.length) gsap.from(words, { y: 70, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" });
    gsap.utils.toArray(".practices .practice").forEach((card, i) => {
      enter(card, {
        trigger: card,
        y: 48,
        x: (i % 2 ? 1 : -1) * Math.min(window.innerWidth * 0.28, 160),
        scale: 1,
      });
    });
  }

  function wren() {
    const img = document.querySelector(".hero-frame img");
    if (img) {
      gsap.fromTo(img, { clipPath: "inset(12% 12% 12% 12%)", scale: 1.06 }, {
        clipPath: "inset(0% 0% 0% 0%)",
        scale: 1,
        duration: 0.55,
        ease: "power2.out",
        scrollTrigger: { trigger: ".hero", start: "top 90%", toggleActions: "play none none none" },
      });
    }
    const words = splitWords(document.querySelector(".hero-card h1"));
    if (words.length) gsap.from(words, { y: 70, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" });
    gsap.utils.toArray("#grid .product").forEach((card, i) => {
      enter(card, {
        trigger: card,
        y: 180,
        scale: 0.68,
        rotation: narrow() ? 0 : (i % 2 ? 6 : -6),
      });
    });
  }

  const pages = { home, finch, yards, halden, rowe, wren };
  let ctx;

  function build() {
    if (ctx) ctx.revert();
    ctx = gsap.context(() => {
      const page = document.body.dataset.site || "home";
      if (page !== "home") progressBar();
      if (pages[page]) pages[page]();
    });
    ScrollTrigger.refresh();
  }

  function refresh() {
    ScrollTrigger.refresh();
  }

  window.addEventListener("load", () => {
    try { build(); }
    catch (error) {
      root.classList.remove("is-scrolly", "is-scrolly-steps", "is-scrolly-h", "is-scrolly-practices");
      showReveals();
      return;
    }
    refresh();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    requestAnimationFrame(() => requestAnimationFrame(refresh));
  });
})();
