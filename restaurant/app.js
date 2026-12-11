import { business, gallery, hours, menu, starterReviews } from "./content.js";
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
  mountReviews,
  parseDate,
  refCode,
  renderHours,
  requireChecked,
  requireEmail,
  requirePhone,
  requireText,
  saveStore,
  slotsFor,
  upcomingDays,
  watchReveal,
} from "../src/widgets.js";

const CART_KEY = "liferoot-cart-finch";
let cart = loadStore(CART_KEY, []);

bindBusiness(business);
closeSectionMenus();
renderHours(document.getElementById("hours-list"), hours);
renderHours(document.getElementById("hours-visit"), hours);

function isOpen(date) {
  return hours.some((row) => row.days?.includes(date.getDay()));
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function diet() {
  return document.querySelector('#diet input:checked')?.value || "all";
}

function renderMenu() {
  const chosen = diet();
  const items = menu.filter((item) => chosen === "all" || item.tags?.includes(chosen));
  const categories = [...new Set(items.map((item) => item.category))];
  document.getElementById("cat-nav").innerHTML = categories
    .map((category) => `<a href="#cat-${slug(category)}">${escape(category)}</a>`)
    .join("");
  document.getElementById("menu-list").innerHTML = categories
    .map((category) => {
      const dishes = items.filter((item) => item.category === category);
      return `<section class="menu-cat" id="cat-${slug(category)}">
        <h3>${escape(category)}</h3>
        ${dishes.map(dishHtml).join("")}
      </section>`;
    })
    .join("");
}

function dishHtml(item) {
  return `<article class="dish${item.image ? " has-photo" : ""}">
    ${item.image ? `<img src="${item.image}" alt="${escape(item.alt || item.name)}" loading="lazy">` : ""}
    <div>
      <h4>${escape(item.name)}</h4>
      <p>${escape(item.detail)}</p>
      ${item.tags?.includes("vegetarian") ? '<span class="tag">Vegetarian</span>' : ""}
    </div>
    <div class="dish-buy">
      <span class="price">${money(item.price)}</span>
      <button class="add" type="button" data-add="${item.id}">Add</button>
    </div>
  </article>`;
}

document.getElementById("diet").addEventListener("change", renderMenu);
document.getElementById("menu-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const item = menu.find((dish) => dish.id === button.dataset.add);
  if (!item) return;
  const row = cart.find((line) => line.id === item.id);
  if (row) row.qty += 1;
  else cart.push({ id: item.id, qty: 1 });
  saveStore(CART_KEY, cart);
  syncCount();
  announce(`${item.name} added to the pickup order.`);
});

document.getElementById("gallery-grid").innerHTML = gallery
  .map(
    (photo) => `<figure>
      <img src="${photo.src}" alt="${escape(photo.alt)}" loading="lazy">
    </figure>`
  )
  .join("");

const orderDialog = document.getElementById("order-dialog");
const orderForm = document.getElementById("order-form");
const orderSuccess = document.getElementById("order-success");

function syncCount() {
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.hidden = count === 0;
    el.textContent = String(count);
  });
}

function lineItems() {
  return cart
    .map((line) => {
      const item = menu.find((dish) => dish.id === line.id);
      return item ? { ...item, qty: line.qty } : null;
    })
    .filter(Boolean);
}

function renderLines() {
  const lines = lineItems();
  const host = document.getElementById("order-lines");
  const rest = document.getElementById("order-rest");
  if (!lines.length) {
    host.innerHTML = `<p>The ticket is empty. Add a dish from the menu.</p>`;
    document.getElementById("order-total").textContent = "";
    rest.hidden = true;
    return;
  }
  rest.hidden = false;
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  host.innerHTML = lines
    .map(
      (line) => `<div class="line">
        <strong>${escape(line.name)}</strong>
        <span class="price">${money(line.price * line.qty)}</span>
        <div class="qty">
          <button type="button" data-qty="${line.id}" data-dir="-1" aria-label="Fewer ${escape(line.name)}">−</button>
          <span>${line.qty}</span>
          <button type="button" data-qty="${line.id}" data-dir="1" aria-label="More ${escape(line.name)}">+</button>
          <button type="button" class="text-btn" data-remove="${line.id}">Remove</button>
        </div>
      </div>`
    )
    .join("");
  document.getElementById("order-total").innerHTML = `<strong>Subtotal ${money(subtotal)}</strong>`;
}

function ensurePickupDays() {
  const host = document.getElementById("pickup-days");
  if (host.childElementCount) return;
  host.innerHTML = dayRadios("date", upcomingDays(10, isOpen));
}

function renderPickupTimes() {
  const host = document.getElementById("pickup-times");
  const iso = orderForm.elements.date?.value;
  if (!iso) {
    host.innerHTML = `<p class="fine">Choose a day first.</p>`;
    return;
  }
  const slots = slotsFor(parseDate(iso), hours, { leadHours: 0.75 });
  host.innerHTML = slots.length
    ? choiceRadios("time", slots.map((slot) => ({ value: slot.label, label: slot.label })))
    : `<p class="fine">The kitchen is done with new tickets for that day.</p>`;
}

function openCart() {
  orderSuccess.hidden = true;
  orderForm.hidden = false;
  ensurePickupDays();
  renderPickupTimes();
  renderLines();
  if (!orderDialog.open) orderDialog.showModal();
}

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-open-cart]")) openCart();
});

orderForm.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-order]")) orderDialog.close();
  const qty = event.target.closest("[data-qty]");
  const remove = event.target.closest("[data-remove]");
  const id = qty?.dataset.id || remove?.dataset.id;
  if (!id) return;
  const row = cart.find((line) => line.id === id);
  if (!row) return;
  row.qty += remove ? -99 : Number(qty.dataset.dir);
  if (row.qty <= 0) cart = cart.filter((line) => line.id !== id);
  saveStore(CART_KEY, cart);
  syncCount();
  renderLines();
});

orderForm.addEventListener("change", (event) => {
  if (event.target.name === "date") renderPickupTimes();
});

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(orderForm);
  const lines = lineItems();
  if (!lines.length) {
    announce("Add a dish before placing the order.");
    return;
  }
  const date = requireChecked(orderForm, "date", "Choose a pickup day.");
  const time = requireChecked(orderForm, "time", "Choose a pickup time.");
  const name = requireText(orderForm, "name", "a name");
  const phone = requirePhone(orderForm, "phone");
  if (!date || !time || !name || !phone) {
    firstInvalid(orderForm);
    return;
  }
  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const code = refCode("CF");
  const notes = orderForm.elements.notes.value.trim();
  cart = [];
  saveStore(CART_KEY, cart);
  syncCount();
  orderForm.hidden = true;
  orderSuccess.hidden = false;
  orderSuccess.innerHTML = `
    <p class="kicker">Ticket ${escape(code)}</p>
    <h3>The kitchen has it.</h3>
    <p>${escape(name)} · pickup ${escape(longDate(date))} at ${escape(time)}</p>
    <ul>${lines.map((line) => `<li>${line.qty} × ${escape(line.name)}</li>`).join("")}</ul>
    <p><strong>${money(total)}</strong> due at the counter. Nothing was charged.</p>
    ${notes ? `<p>Note: ${escape(notes)}</p>` : ""}
    <button class="btn" type="button" id="another-order">Start another ticket</button>
    <button class="btn secondary" type="button" id="close-order">Close</button>`;
  orderSuccess.tabIndex = -1;
  orderSuccess.focus();
  announce(`Pickup order ${code} saved in this browser.`);
});

orderDialog.addEventListener("close", () => {
  if (orderSuccess.hidden) return;
  orderForm.reset();
  document.getElementById("pickup-times").innerHTML = `<p class="fine">Choose a day first.</p>`;
  orderSuccess.hidden = true;
  orderForm.hidden = false;
  renderLines();
});

orderSuccess.addEventListener("click", (event) => {
  if (event.target.id === "close-order") {
    orderDialog.close();
    return;
  }
  if (event.target.id !== "another-order") return;
  orderForm.reset();
  document.getElementById("pickup-times").innerHTML = `<p class="fine">Choose a day first.</p>`;
  orderSuccess.hidden = true;
  orderForm.hidden = false;
  renderLines();
});

const reserveForm = document.getElementById("reserve-form");
const reserveSuccess = document.getElementById("reserve-success");
document.getElementById("reserve-days").innerHTML = dayRadios("date", upcomingDays(14, isOpen));
document.getElementById("reserve-times").innerHTML = `<p class="fine">Choose a day to see seatings.</p>`;

reserveForm.addEventListener("change", (event) => {
  if (event.target.name !== "date") return;
  const slots = slotsFor(parseDate(event.target.value), hours, { leadHours: 0.5 });
  document.getElementById("reserve-times").innerHTML = slots.length
    ? choiceRadios("time", slots.map((slot) => ({ value: slot.label, label: slot.label })))
    : `<p class="fine">No seatings left that day.</p>`;
});

reserveForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(reserveForm);
  const date = requireChecked(reserveForm, "date", "Choose a day.");
  const time = requireChecked(reserveForm, "time", "Choose a seating.");
  const name = requireText(reserveForm, "name", "a name");
  const phone = requirePhone(reserveForm, "phone");
  const email = requireEmail(reserveForm, "email");
  if (!date || !time || !name || !phone || !email) {
    firstInvalid(reserveForm);
    return;
  }
  const party = reserveForm.elements.party.value;
  const notes = reserveForm.elements.notes.value.trim();
  const code = refCode("CF");
  reserveForm.hidden = true;
  reserveSuccess.hidden = false;
  reserveSuccess.innerHTML = `
    <p class="kicker">Reference ${escape(code)}</p>
    <h3>The table is noted.</h3>
    <p>${escape(longDate(date))} at ${escape(time)} · party of ${escape(party)} · ${escape(name)}</p>
    ${notes ? `<p>Request: ${escape(notes)}</p>` : ""}
    <p class="fine">We'll hold the sample table for 15 minutes. Nothing was sent to a restaurant.</p>
    <button class="btn" type="button" id="another-reserve">Book another</button>`;
  reserveSuccess.tabIndex = -1;
  reserveSuccess.focus();
  announce(`Reservation ${code} saved in this browser.`);
});

reserveSuccess.addEventListener("click", (event) => {
  if (event.target.id !== "another-reserve") return;
  reserveForm.reset();
  document.getElementById("reserve-times").innerHTML = `<p class="fine">Choose a day to see seatings.</p>`;
  reserveSuccess.hidden = true;
  reserveForm.hidden = false;
});

mountReviews(document.getElementById("review-root"), {
  storageKey: "liferoot-reviews-finch",
  seed: starterReviews,
  title: "From the dining room",
  lede: "Sample notes for the template. A review you add stays in this browser.",
});

renderMenu();
syncCount();
watchReveal();
