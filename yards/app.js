import {
  addons,
  business,
  cadence,
  comparisons,
  packages,
  serviceZips,
  services,
  sizes,
  starterReviews,
  windows,
} from "./content.js";
import {
  announce,
  bindBusiness,
  choiceRadios,
  clearErrors,
  closeSectionMenus,
  dayRadios,
  escape,
  firstInvalid,
  longDate,
  money,
  mountCompare,
  mountReviews,
  refCode,
  requireChecked,
  requirePhone,
  requireText,
  upcomingDays,
  watchReveal,
} from "../src/widgets.js";

bindBusiness(business);
closeSectionMenus();

const icons = {
  lawn: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 24c2-6 4-8 6-8s2 4 4 4 2-6 5-8 5 4 5 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4 26h24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  garden: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 16v10M10 22c2-2 4-2 6 0s4 2 6 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  cleanup: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 22c4-8 12-8 16 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16 8v6M12 12h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  stone: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="18" width="8" height="6" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="14" y="14" width="8" height="6" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="18" y="20" width="8" height="6" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  sprout: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 26V14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M16 18c-4-1-6-5-6-8 4 0 7 2 8 6M16 16c3-2 7-2 9-1-1 4-4 6-8 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  drop: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 5c4 6 8 9 8 14a8 8 0 0 1-16 0c0-5 4-8 8-14z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
};

document.getElementById("service-grid").innerHTML = services
  .map(
    (service) => `<article class="service">
      ${icons[service.icon] || ""}
      <h3>${escape(service.name)}</h3>
      <p>${escape(service.detail)}</p>
    </article>`
  )
  .join("");

document.getElementById("choice-service").innerHTML = choiceRadios(
  "service",
  services.map((service) => ({ value: service.id, label: service.name })),
  { checked: "lawn" }
);
document.getElementById("choice-size").innerHTML = choiceRadios(
  "size",
  sizes.map((size) => ({ value: size.id, label: size.label })),
  { checked: "lot" }
);
document.getElementById("choice-cadence").innerHTML = choiceRadios(
  "cadence",
  cadence.map((item) => ({ value: item.id, label: item.label })),
  { checked: "once" }
);
document.getElementById("choice-addons").innerHTML = addons
  .map(
    (addon) => `<label class="choice">
      <input type="checkbox" name="addon" value="${addon.id}">
      <span>${escape(addon.label)} · ${money(addon.price)}</span>
    </label>`
  )
  .join("");

const openForCrew = (date) => date.getDay() !== 0;
document.getElementById("visit-days").innerHTML = dayRadios("date", upcomingDays(12, openForCrew));
document.getElementById("visit-windows").innerHTML = choiceRadios(
  "window",
  windows.map((item) => ({ value: item.label, label: item.label }))
);

function quoteFrom(form) {
  const service = services.find((item) => item.id === form.elements.service.value) || services[0];
  const sizeId = form.elements.size.value || "lot";
  const cadenceId = form.elements.cadence.value || "once";
  const plan = cadence.find((item) => item.id === cadenceId) || cadence[0];
  const size = sizes.find((item) => item.id === sizeId);
  const base = service.prices[sizeId] || 0;
  const extras = [...form.querySelectorAll('input[name="addon"]:checked')].reduce((sum, input) => {
    const addon = addons.find((item) => item.id === input.value);
    return sum + (addon?.price || 0);
  }, 0);
  const visit = Math.round(base * plan.factor) + extras;
  return { visit, service, size, plan };
}

const form = document.getElementById("schedule-form");
const success = document.getElementById("schedule-success");
const amount = document.getElementById("quote-amount");
const note = document.getElementById("quote-note");

function paintQuote() {
  const quote = quoteFrom(form);
  amount.textContent = money(quote.visit);
  note.textContent = `${quote.size?.label || "Property"} · ${quote.service.name} · ${quote.plan.label.toLowerCase()}`;
}

form.addEventListener("change", paintQuote);
form.addEventListener("input", paintQuote);
paintQuote();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(form);
  const service = requireChecked(form, "service", "Choose a service.");
  const size = requireChecked(form, "size", "Choose a property size.");
  const plan = requireChecked(form, "cadence", "Choose how often.");
  const date = requireChecked(form, "date", "Choose a day.");
  const windowLabel = requireChecked(form, "window", "Choose an arrival window.");
  const name = requireText(form, "name", "a name");
  const phone = requirePhone(form, "phone");
  const address = requireText(form, "address", "the property address");
  if (!service || !size || !plan || !date || !windowLabel || !name || !phone || !address) {
    firstInvalid(form);
    return;
  }
  const quote = quoteFrom(form);
  const code = refCode("FY");
  form.hidden = true;
  success.hidden = false;
  success.innerHTML = `
    <p class="kicker">Request ${escape(code)}</p>
    <h3>The visit is on the sample calendar.</h3>
    <p>${escape(quote.service.name)} · ${escape(quote.size.label)} · ${escape(quote.plan.label)}</p>
    <p>${escape(longDate(date))} · arrival ${escape(windowLabel)}</p>
    <p>${escape(address)}</p>
    <p class="quote-price">${money(quote.visit)}</p>
    <p class="fine">Estimated visit for ${escape(name)}. Demo only — no crew was booked.</p>
    <button class="btn" type="button" id="another-visit">Plan another visit</button>`;
  success.tabIndex = -1;
  success.focus();
  announce(`Visit request ${code} saved in this browser.`);
});

success.addEventListener("click", (event) => {
  if (event.target.id !== "another-visit") return;
  form.reset();
  form.querySelector('input[name="service"][value="lawn"]').checked = true;
  form.querySelector('input[name="size"][value="lot"]').checked = true;
  form.querySelector('input[name="cadence"][value="once"]').checked = true;
  form.hidden = false;
  success.hidden = true;
  paintQuote();
});

document.getElementById("compares").innerHTML = comparisons
  .map(
    (pair, index) => `<figure class="compare-card">
      <div class="compare" data-compare>
        <img src="${pair.after}" alt="${escape(pair.afterAlt)}">
        <div class="compare-top">
          <img src="${pair.before}" alt="${escape(pair.beforeAlt)}">
        </div>
        <span class="handle" aria-hidden="true">↔</span>
        <input type="range" min="5" max="95" value="48" aria-label="Drag to compare before and after, pair ${index + 1}">
      </div>
      <figcaption>${escape(pair.caption)}</figcaption>
    </figure>`
  )
  .join("");
document.querySelectorAll("[data-compare]").forEach(mountCompare);

document.getElementById("package-grid").innerHTML = packages
  .map(
    (item) => `<article class="package${item.featured ? " is-featured" : ""}">
      <h3>${escape(item.name)}</h3>
      <p class="price">${escape(item.price)}</p>
      <p>${escape(item.detail)}</p>
    </article>`
  )
  .join("");

const towns = [...new Set(serviceZips.map((item) => item.town))];
document.getElementById("town-chips").innerHTML = towns.map((town) => `<li>${escape(town)}</li>`).join("");

const areaForm = document.getElementById("area-form");
const areaResult = document.getElementById("area-result");
areaForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const zip = areaForm.elements.zip.value.trim();
  areaResult.hidden = false;
  if (!/^\d{5}$/.test(zip)) {
    areaResult.className = "notice bad";
    areaResult.textContent = "Enter a 5-digit ZIP.";
    return;
  }
  const match = serviceZips.find((item) => item.zip === zip);
  if (match) {
    areaResult.className = "notice";
    areaResult.textContent = `Yes. ${match.town} (${zip}) is on the sample route.`;
  } else {
    areaResult.className = "notice bad";
    areaResult.textContent = `${zip} isn't on the sample route. Call and ask — the list is easy to edit.`;
  }
});

mountReviews(document.getElementById("review-root"), {
  storageKey: "liferoot-reviews-yards",
  seed: starterReviews,
  title: "From the route",
  lede: "Sample notes from neighbors. A review you add stays in this browser.",
});

watchReveal();
