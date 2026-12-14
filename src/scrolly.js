/* scrolly-timing-2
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
  const pinStart = document.body.dataset.site ? "top 120px" : "top 72px";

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
    const words = splitWords(document.querySelector(".hero h1"));
    if (words.length) {
      gsap.from(words, { y: 70, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" });
    }

    const steps = gsap.utils.toArray(".steps li");
    if (steps.length > 1) {
      root.classList.add("is-scrolly-steps");
      steps.forEach((step, i) => gsap.set(step, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 80, scale: i === 0 ? 1 : 0.9 }));
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".steps",
          start: pinStart,
          end: () => "+=" + window.innerHeight * 0.42 * (steps.length - 1),
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      steps.forEach((step, i) => {
        if (i === 0) return;
        const at = i - 1;
        tl.to(step, { autoAlpha: 1, y: 0, scale: 1, duration: 0.28, ease: "power1.out" }, at);
        tl.to(steps[i - 1], { autoAlpha: 0, y: -28, duration: 0.28 }, at);
      });
    }

    const pin = document.querySelector(".h-pin");
    const track = document.querySelector(".h-pin .portfolio");
    if (pin && track) {
      root.classList.add("is-scrolly-h");
      gsap.to(track, {
        x: () => -(track.scrollWidth - pin.clientWidth),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          pin: true,
          scrub: true,
          start: pinStart,
          end: () => "+=" + Math.max(1, track.scrollWidth - pin.clientWidth),
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    }

    gsap.utils.toArray("#packages .price-card, #care .price-card").forEach((card, i) => {
      const shift = (i % 3) - 1;
      enter(card, {
        trigger: card,
        y: 160,
        x: narrow() ? 0 : shift * 110,
        rotation: narrow() ? 0 : shift * 8,
        scale: 0.74,
      });
    });

    gsap.utils.toArray(".policy-grid li").forEach((item, i) => {
      enter(item, {
        trigger: item,
        y: 90,
        x: (i % 2 ? 1 : -1) * Math.min(window.innerWidth * 0.42, 240),
        scale: 0.9,
      });
    });

    enter(".form-card", { trigger: "#draft", y: 150, scale: 0.88, clipPath: "inset(14% 8% 14% 8%)" });
    enter("#faq .faqs", { trigger: "#faq", y: 100, scale: 0.94 });

    [
      ["#work", "#E4EDE2"],
      ["#packages", "#F3E6DE"],
      ["#policies", "#E7EFE4"],
      ["#draft", "#F6EFE6"],
    ].forEach(([sel, color]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      gsap.fromTo(el, { backgroundColor: "#F6F3EC" }, {
        backgroundColor: color,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 95%", end: "top 70%", scrub: true },
      });
    });
  }

  function finch() {
    const hero = document.querySelector(".hero");
    const img = hero && hero.querySelector("img");
    const words = splitWords(hero && hero.querySelector("h1"));
    if (words.length) gsap.from(words, { y: 70, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" });
    if (hero && img) {
      gsap.fromTo(img, { scale: 1.12 }, {
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: pinStart,
          end: () => "+=" + Math.round(window.innerHeight * 0.4),
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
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
    const cards = gsap.utils.toArray(".practices .practice");
    if (cards.length > 1) {
      root.classList.add("is-scrolly-practices");
      cards.forEach((card, i) => gsap.set(card, { autoAlpha: i === 0 ? 1 : 0, x: i === 0 ? 0 : 80, y: i === 0 ? 0 : 40 }));
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".practices",
          start: pinStart,
          end: () => "+=" + window.innerHeight * 0.38 * (cards.length - 1),
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      cards.forEach((card, i) => {
        if (i === 0) return;
        const at = i - 1;
        tl.to(card, { autoAlpha: 1, x: 0, y: 0, duration: 0.28, ease: "power1.out" }, at);
        tl.to(cards[i - 1], { autoAlpha: 0, x: -60, duration: 0.28 }, at);
      });
    }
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
      progressBar();
      const page = document.body.dataset.site || "home";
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
