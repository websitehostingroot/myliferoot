import { rootPrefix, sites } from "./sites.js";

if (!document.documentElement.classList.contains("is-embed") && document.body?.dataset.site) {
  const current = document.body.dataset.site;
  const site = sites.find((item) => item.id === current);
  if (site) {
    const pre = rootPrefix();
    const nav = document.createElement("nav");
    nav.className = "lr-switch";
    nav.setAttribute("aria-label", "Template switcher");
    const full = sites
      .map(
        (item) =>
          `<a href="${pre}${item.path}" ${item.id === current ? 'aria-current="page"' : ""}>${item.label}</a>`
      )
      .join("");
    const pop = sites
      .map(
        (item) =>
          `<a href="${pre}${item.path}" ${item.id === current ? 'aria-current="page"' : ""}><span>${item.label}</span></a>`
      )
      .join("");
    nav.innerHTML = `
      <a class="lr-brand" href="${pre}">Life Root</a>
      <div class="lr-full">${full}</div>
      <div class="lr-more">
        <button type="button" aria-expanded="false" aria-haspopup="true">${site.label}</button>
        <div class="lr-pop" hidden>${pop}</div>
      </div>
      <div class="lr-devices" role="group" aria-label="Preview width">
        <a href="${pre}${site.path}" aria-pressed="true" aria-label="Desktop preview">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 20h8M12 16v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          <span>Desktop</span>
        </a>
        <a href="${pre}preview.html#site=${current}&device=mobile" aria-pressed="false" aria-label="Mobile preview">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          <span>Mobile</span>
        </a>
      </div>`;
    document.body.append(nav);

    const more = nav.querySelector(".lr-more");
    const button = more.querySelector("button");
    const popEl = more.querySelector(".lr-pop");
    const close = () => {
      button.setAttribute("aria-expanded", "false");
      popEl.hidden = true;
    };
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      if (open) close();
      else {
        button.setAttribute("aria-expanded", "true");
        popEl.hidden = false;
      }
    });
    document.addEventListener("click", (event) => {
      if (!more.contains(event.target)) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });
  }
}
