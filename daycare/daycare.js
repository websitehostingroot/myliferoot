(function () {
  const form = document.getElementById("tour-form");
  const thanks = document.getElementById("tour-thanks");
  const again = document.getElementById("tour-again");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    form.hidden = true;
    thanks.hidden = false;
  });

  again.addEventListener("click", () => {
    form.reset();
    thanks.hidden = true;
    form.hidden = false;
  });

  document.querySelectorAll(".section-menu a").forEach((link) => {
    link.addEventListener("click", () => {
      link.closest("details").open = false;
    });
  });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodes = [...document.querySelectorAll("[data-rise]")];
  if (reduced) return;

  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      seen.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  nodes.forEach((node) => {
    const box = node.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.9 && box.bottom > 0) {
      node.classList.add("is-in");
    } else {
      node.classList.add("will-rise");
      seen.observe(node);
    }
  });
})();
