import { sites } from "./src/sites.js";

function readParam(name) {
  const query = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
  return query.get(name) || hash.get(name);
}

const id = sites.some((site) => site.id === readParam("site")) ? readParam("site") : "finch";
const device = readParam("device") === "mobile" ? "mobile" : "desktop";
const site = sites.find((item) => item.id === id);

function previewHref(siteId, size) {
  return `preview.html#site=${siteId}&device=${size}`;
}

document.title = `${device === "mobile" ? "Mobile" : "Desktop"} preview · ${site.name}`;
document.getElementById("shell-links").innerHTML = sites
  .map(
    (item) =>
      `<a href="${previewHref(item.id, device)}" ${item.id === id ? 'aria-current="page"' : ""}>${item.label}</a>`
  )
  .join("");
document.getElementById("shell-devices").innerHTML = `
  <a href="${previewHref(id, "desktop")}" ${device === "desktop" ? 'aria-pressed="true"' : 'aria-pressed="false"'}>Desktop</a>
  <a href="${previewHref(id, "mobile")}" ${device === "mobile" ? 'aria-pressed="true"' : 'aria-pressed="false"'}>Mobile</a>`;
const full = document.getElementById("full-page");
full.href = site.path;
full.textContent = "Full page";
const stage = document.getElementById("stage");
stage.classList.toggle("is-mobile", device === "mobile");
const frame = document.getElementById("frame");
frame.title = `${site.name} template`;
frame.src = `${site.path}?embed=1`;
