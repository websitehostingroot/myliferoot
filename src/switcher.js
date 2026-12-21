import { rootPrefix, sites } from "./sites.js";
import { mountTemplateCustomizer } from "../assets/js/customizer.js";

const NAMES = {
  finch: "Restaurant",
  yards: "Yard Service",
  halden: "Real Estate",
  rowe: "Family Law",
  wren: "Vintage Store",
  daycare: "Children's Daycare",
};

if (!document.documentElement.classList.contains("is-embed") && document.body?.dataset.site) {
  const current = document.body.dataset.site;
  const index = sites.findIndex((item) => item.id === current);
  const site = sites[index];
  if (site && NAMES[current]) {
    if (!document.querySelector("link[data-lr-fonts]")) {
      const fonts = document.createElement("link");
      fonts.rel = "stylesheet";
      fonts.href = "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,500;9..40,600&family=Sora:wght@500;600&display=swap";
      fonts.setAttribute("data-lr-fonts", "");
      document.head.append(fonts);
    }

    const pre = rootPrefix();
    const prev = sites[(index - 1 + sites.length) % sites.length];
    const next = sites[(index + 1) % sites.length];
    const nav = document.createElement("nav");
    nav.className = "lr-switch";
    nav.setAttribute("aria-label", "Template Switcher");

    const back = document.createElement("a");
    back.className = "lr-back";
    back.href = `${pre}#work`;
    back.textContent = "Back to Life Root";

    const previous = document.createElement("a");
    previous.className = "lr-step";
    previous.href = `${pre}${prev.path}`;
    previous.textContent = "Previous";
    previous.setAttribute("aria-label", `Previous: ${NAMES[prev.id]}`);

    const following = document.createElement("a");
    following.className = "lr-step";
    following.href = `${pre}${next.path}`;
    following.textContent = "Next";
    following.setAttribute("aria-label", `Next: ${NAMES[next.id]}`);

    const label = document.createElement("label");
    label.className = "lr-pick";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Choose a Template");
    sites.forEach((item) => {
      const option = document.createElement("option");
      option.value = `${pre}${item.path}`;
      option.textContent = NAMES[item.id] || item.label;
      option.selected = item.id === current;
      select.append(option);
    });
    select.addEventListener("change", () => {
      if (select.value) location.href = select.value;
    });
    label.append(select);

    nav.append(back, previous, label, following);
    document.body.append(nav);
    mountTemplateCustomizer();
  }
}
