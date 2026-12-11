import { business, listings, showingTimes, starterReviews } from "./content.js";
import {
  announce,
  bindBusiness,
  choiceRadios,
  clearErrors,
  closeSectionMenus,
  dayRadios,
  escape,
  firstInvalid,
  loadStore,
  longDate,
  money,
  monthlyPayment,
  mountReviews,
  refCode,
  requireChecked,
  requireEmail,
  requirePhone,
  requireText,
  saveStore,
  upcomingDays,
  watchReveal,
} from "../src/widgets.js";

const SAVE_KEY = "liferoot-saved-halden";
let saved = new Set(loadStore(SAVE_KEY, []));

bindBusiness(business);
closeSectionMenus();

const heart = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z"/></svg>`;

const typeSelect = document.getElementById("f-type");
const types = ["Any type", ...new Set(listings.map((home) => home.type))];
typeSelect.innerHTML = types
  .map((type) => `<option value="${type === "Any type" ? "any" : escape(type)}">${escape(type)}</option>`)
  .join("");

function bedsLabel(home) {
  if (!home.beds) return home.type;
  const baths = Number.isInteger(home.baths) ? home.baths : home.baths.toFixed(1);
  const size = home.sqft ? ` · ${home.sqft.toLocaleString("en-US")} sq ft` : "";
  return `${home.beds} bd · ${baths} ba · ${home.type}${size}`;
}

function matches(home) {
  const type = typeSelect.value;
  const beds = Number(document.getElementById("f-beds").value);
  const price = document.getElementById("f-price").value;
  const savedOnly = document.getElementById("f-saved").checked;
  if (type !== "any" && home.type !== type) return false;
  if (home.beds < beds) return false;
  if (price === "400" && home.price >= 400000) return false;
  if (price === "700" && home.price >= 700000) return false;
  if (price === "1000" && home.price >= 1000000) return false;
  if (price === "1000p" && home.price < 1000000) return false;
  if (savedOnly && !saved.has(home.id)) return false;
  return true;
}

function renderListings() {
  const shown = listings.filter(matches);
  document.getElementById("saved-label").textContent = `Saved only (${saved.size})`;
  document.getElementById("result-count").textContent = `Showing ${shown.length} of ${listings.length} sample homes`;
  document.getElementById("empty").hidden = shown.length > 0;
  document.getElementById("listings").innerHTML = shown
    .map(
      (home) => `<article class="listing">
        <button class="save" type="button" data-save="${home.id}" aria-pressed="${saved.has(home.id)}" aria-label="${saved.has(home.id) ? "Remove" : "Save"} ${escape(home.address)}">${heart}</button>
        <button class="listing-open" type="button" data-open="${home.id}">
          <img src="${home.image}" alt="${escape(home.alt)}" loading="lazy">
          <span class="price">${money(home.price)}</span>
          <span class="addr">${escape(home.address)}</span>
          <span class="meta">${escape(home.city)} · ${escape(bedsLabel(home))}</span>
        </button>
      </article>`
    )
    .join("");
}

function persistSaved() {
  saveStore(SAVE_KEY, [...saved]);
  renderListings();
}

document.getElementById("listings").addEventListener("click", (event) => {
  const save = event.target.closest("[data-save]");
  if (save) {
    const id = save.dataset.save;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    persistSaved();
    const home = listings.find((item) => item.id === id);
    announce(saved.has(id) ? `${home.address} saved.` : `${home.address} removed from saved.`);
    return;
  }
  const open = event.target.closest("[data-open]");
  if (open) openListing(open.dataset.open);
});

["f-type", "f-beds", "f-price", "f-saved"].forEach((id) => {
  document.getElementById(id).addEventListener("change", renderListings);
});
document.getElementById("reset-filters").addEventListener("click", () => {
  typeSelect.value = "any";
  document.getElementById("f-beds").value = "0";
  document.getElementById("f-price").value = "any";
  document.getElementById("f-saved").checked = false;
  renderListings();
});

const dialog = document.getElementById("listing-dialog");
function openListing(id) {
  const home = listings.find((item) => item.id === id);
  if (!home) return;
  document.getElementById("listing-title").textContent = home.address;
  document.getElementById("listing-detail").innerHTML = `
    <img src="${home.image}" alt="${escape(home.alt)}">
    <p class="price" style="font-family:var(--serif);font-size:2rem;margin:0">${money(home.price)}</p>
    <p>${escape(home.city)} · ${escape(bedsLabel(home))}</p>
    <p>${escape(home.blurb)}</p>
    <div class="detail-actions">
      <button class="btn" type="button" data-schedule="${home.id}">Schedule a showing</button>
      <button class="btn secondary" type="button" data-price="${home.price}">Use this price</button>
      <button class="btn secondary" type="button" data-save="${home.id}">${saved.has(home.id) ? "Saved" : "Save"}</button>
    </div>`;
  if (!dialog.open) dialog.showModal();
}

dialog.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-listing]")) dialog.close();
  const schedule = event.target.closest("[data-schedule]");
  if (schedule) {
    document.getElementById("showing-listing").value = schedule.dataset.schedule;
    dialog.close();
    document.getElementById("showing").scrollIntoView({ behavior: "smooth" });
  }
  const price = event.target.closest("[data-price]");
  if (price) {
    document.getElementById("m-price").value = price.dataset.price;
    paintMortgage();
    dialog.close();
    document.getElementById("mortgage").scrollIntoView({ behavior: "smooth" });
    announce("Home price added to the estimate.");
  }
  const save = event.target.closest("[data-save]");
  if (save && event.target.closest(".detail-actions")) {
    const id = save.dataset.save;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    persistSaved();
    save.textContent = saved.has(id) ? "Saved" : "Save";
  }
});

const priceInput = document.getElementById("m-price");
const downInput = document.getElementById("m-down");
const rateInput = document.getElementById("m-rate");
const yearsInput = document.getElementById("m-years");

function paintMortgage() {
  const price = Math.max(0, Number(priceInput.value) || 0);
  const downPct = Number(downInput.value) || 0;
  const rate = Number(rateInput.value) || 0;
  const years = Number(yearsInput.value) || 30;
  const loan = price * (1 - downPct / 100);
  const monthly = monthlyPayment(loan, rate, years);
  document.getElementById("down-readout").textContent = `${downPct}% · ${money(price * downPct / 100)}`;
  document.getElementById("m-payment").textContent = `${money(Math.round(monthly))} / month`;
  document.getElementById("m-detail").textContent = `${money(Math.round(loan))} financed at ${rate}% for ${years} years. Principal and interest only.`;
}

document.getElementById("mortgage-form").addEventListener("input", paintMortgage);
paintMortgage();

const towns = [...new Set(listings.map((home) => home.city))];
const blurbs = {
  Hudson: "Three sample homes, from a condo to a two-unit house.",
  Catskill: "A porch on a walkable street, in this set.",
  Athens: "A smaller house, useful if the budget is the point.",
  Rhinebeck: "The high end of the sample list.",
  Kingston: "A one-bedroom near a trail, invented fee and all.",
  Tivoli: "Land only, in this sample.",
  Saugerties: "An end-unit townhouse.",
};
document.getElementById("town-list").innerHTML = towns
  .map((town) => {
    const count = listings.filter((home) => home.city === town).length;
    return `<article class="neighborhood">
      <h3>${escape(town)}</h3>
      <p>${count} sample ${count === 1 ? "home" : "homes"}. ${escape(blurbs[town] || "")}</p>
    </article>`;
  })
  .join("");

const showingForm = document.getElementById("showing-form");
const showingSuccess = document.getElementById("showing-success");
document.getElementById("showing-listing").innerHTML = listings
  .map((home) => `<option value="${home.id}">${escape(home.address)}, ${escape(home.city)}</option>`)
  .join("");
document.getElementById("showing-days").innerHTML = dayRadios(
  "date",
  upcomingDays(16, (date) => date.getDay() !== 0)
);
document.getElementById("showing-times").innerHTML = choiceRadios(
  "time",
  showingTimes.map((time) => ({ value: time, label: time }))
);

showingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(showingForm);
  const listingId = showingForm.elements.listing.value;
  const date = requireChecked(showingForm, "date", "Choose a day.");
  const time = requireChecked(showingForm, "time", "Choose a time.");
  const name = requireText(showingForm, "name", "a name");
  const phone = requirePhone(showingForm, "phone");
  const email = requireEmail(showingForm, "email");
  if (!listingId) {
    /* select always has a value */
  }
  if (!date || !time || !name || !phone || !email) {
    firstInvalid(showingForm);
    return;
  }
  const home = listings.find((item) => item.id === listingId);
  const code = refCode("HC");
  showingForm.hidden = true;
  showingSuccess.hidden = false;
  showingSuccess.innerHTML = `
    <p class="kicker">Request ${escape(code)}</p>
    <h3>The showing is noted.</h3>
    <p>${escape(home.address)}, ${escape(home.city)}</p>
    <p>${escape(longDate(date))} at ${escape(time)} · ${escape(name)}</p>
    <p class="fine">Demo only. Nothing was sent to a broker.</p>
    <button class="btn" type="button" id="another-showing">Request another</button>`;
  showingSuccess.tabIndex = -1;
  showingSuccess.focus();
  announce(`Showing request ${code} saved in this browser.`);
});

showingSuccess.addEventListener("click", (event) => {
  if (event.target.id !== "another-showing") return;
  showingForm.hidden = false;
  showingSuccess.hidden = true;
  showingForm.reset();
});

mountReviews(document.getElementById("review-root"), {
  storageKey: "liferoot-reviews-halden",
  seed: starterReviews,
  title: "From people who looked",
  lede: "Sample notes. A review you add stays in this browser.",
});

renderListings();
watchReveal();
