import {
  business,
  deliverySteps,
  deliveryWindows,
  freeOver,
  hours,
  pickupSteps,
  pickupWindows,
  products,
  seedOrders,
  starterReviews,
  zones,
} from "./content.js";
import {
  announce,
  bindBusiness,
  clearErrors,
  closeSectionMenus,
  escape,
  firstInvalid,
  isoDate,
  loadStore,
  longDate,
  money,
  mountReviews,
  refCode,
  renderHours,
  requireChecked,
  requireEmail,
  requirePhone,
  requireText,
  saveStore,
  setError,
  watchReveal,
} from "../src/widgets.js";

const CART_KEY = "liferoot-cart-wren";
const ORDER_KEY = "liferoot-orders-wren";
const STATUS_KEY = "liferoot-status-wren";

let cart = loadStore(CART_KEY, []);
const checkout = { method: "pickup", day: "", window: "", zip: "" };

const shopBlock = document.getElementById("shop-block");
const panel = document.getElementById("panel");
const grid = document.getElementById("grid");
const filtersEl = document.getElementById("filters");

bindBusiness(business);
closeSectionMenus();
renderHours(document.getElementById("hours-list"), hours);
document.getElementById("hours-strip").innerHTML = hours
  .map((row) => `<span><strong>${escape(row.label)}</strong> ${escape(row.value)}</span>`)
  .join("");
document.getElementById("zone-note").textContent = `Local delivery: ${zones
  .map((zone) => `${zone.town} (${zone.zip})`)
  .join(", ")}. Free over ${money(freeOver)}.`;

function saveCart() {
  saveStore(CART_KEY, cart);
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  document.getElementById("cart-count").textContent = String(count);
}

function productById(id) {
  return products.find((item) => item.id === id);
}

function cartLines() {
  return cart
    .map((line) => {
      const product = productById(line.id);
      return product ? { ...product, qty: line.qty } : null;
    })
    .filter(Boolean);
}

function inCart(id) {
  return cart.find((line) => line.id === id);
}

function addToCart(id) {
  const product = productById(id);
  if (!product) return;
  const row = inCart(id);
  if (product.unique) {
    if (row) {
      announce(`${product.name} is already in the cart.`);
      return;
    }
    cart.push({ id, qty: 1 });
  } else if (row) {
    if (row.qty >= product.stock) {
      announce(`Only ${product.stock} left.`);
      return;
    }
    row.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  announce(`${product.name} added to the cart.`);
}

function setQty(id, qty) {
  const product = productById(id);
  if (!product) return;
  if (qty <= 0) cart = cart.filter((line) => line.id !== id);
  else {
    const row = inCart(id);
    const next = Math.min(qty, product.stock);
    if (row) row.qty = next;
  }
  saveCart();
}

function buildFilters() {
  const categories = ["All", ...new Set(products.map((item) => item.category))];
  const eras = [...new Set(products.map((item) => item.era))];
  filtersEl.innerHTML = `
    <div class="choices" role="radiogroup" aria-label="Category">
      ${categories
        .map(
          (category, index) => `<label class="choice">
            <input type="radio" name="category" value="${category === "All" ? "all" : escape(category)}" ${index === 0 ? "checked" : ""}>
            <span>${escape(category)}</span>
          </label>`
        )
        .join("")}
    </div>
    <div class="filter-line">
      <label class="field"><span>Era</span>
        <select name="era"><option value="all">Any era</option>${eras.map((era) => `<option value="${escape(era)}">${escape(era)}</option>`).join("")}</select>
      </label>
      <label class="field"><span>Price</span>
        <select name="price">
          <option value="all">Any price</option>
          <option value="50">Under $50</option>
          <option value="100">Under $100</option>
          <option value="300">Under $300</option>
        </select>
      </label>
      <label class="field"><span>Search</span>
        <input name="q" type="search" placeholder="Lamp, wool, oak">
      </label>
    </div>
    <p class="shop-count" id="shop-count" aria-live="polite"></p>`;
  filtersEl.addEventListener("change", renderGrid);
  filtersEl.addEventListener("input", (event) => {
    if (event.target.name === "q") renderGrid();
  });
}

function filteredProducts() {
  const category = filtersEl.querySelector('input[name="category"]:checked')?.value || "all";
  const era = filtersEl.querySelector('[name="era"]').value;
  const price = filtersEl.querySelector('[name="price"]').value;
  const query = filtersEl.querySelector('[name="q"]').value.trim().toLowerCase();
  return products.filter((product) => {
    if (category !== "all" && product.category !== category) return false;
    if (era !== "all" && product.era !== era) return false;
    if (price === "50" && product.price >= 50) return false;
    if (price === "100" && product.price >= 100) return false;
    if (price === "300" && product.price >= 300) return false;
    if (query && !`${product.name} ${product.detail}`.toLowerCase().includes(query)) return false;
    return true;
  });
}

function addLabel(product) {
  const row = inCart(product.id);
  if (product.unique && row) return "In the cart";
  if (!product.unique && row && row.qty >= product.stock) return "All in the cart";
  return "Add";
}

function renderGrid() {
  const shown = filteredProducts();
  document.getElementById("shop-count").textContent = `${shown.length} of ${products.length} pieces`;
  grid.innerHTML = shown.length
    ? shown
        .map((product) => {
          const disabled = addLabel(product) !== "Add" ? "disabled" : "";
          return `<article class="product">
            <a href="#item/${product.id}">
              <img src="${product.image}" alt="${escape(product.alt)}" loading="lazy">
              <h3>${escape(product.name)}</h3>
            </a>
            <p class="meta">${escape(product.era)} · ${escape(product.category)}</p>
            <p class="price">${money(product.price)}</p>
            <button class="btn" type="button" data-add="${product.id}" ${disabled}>${addLabel(product)}</button>
          </article>`;
        })
        .join("")
    : `<p>Nothing on the shelf matches. Clear the search or choose another category.</p>`;
}

function showShop() {
  shopBlock.hidden = false;
  panel.hidden = true;
  panel.innerHTML = "";
  renderGrid();
  document.title = "Little Wren Vintage · Hudson";
}

function showPanel(html, title) {
  shopBlock.hidden = true;
  panel.hidden = false;
  panel.innerHTML = html;
  document.title = `${title} · Little Wren Vintage`;
  panel.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function showItem(id) {
  const product = productById(id);
  if (!product) {
    showPanel(`<p>That piece is no longer on the sample list.</p><a class="back" href="#shop">Back to the shop</a>`, "Missing");
    return;
  }
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);
  const disabled = addLabel(product) !== "Add" ? "disabled" : "";
  showPanel(
    `<a class="back" href="#shop">Back to the shop</a>
    <article class="detail">
      <img src="${product.image}" alt="${escape(product.alt)}">
      <div>
        <p class="kicker">${escape(product.era)} · ${escape(product.category)}</p>
        <h2>${escape(product.name)}</h2>
        <p class="price" style="font-family:var(--serif);font-size:2rem">${money(product.price)}</p>
        <p>${escape(product.detail)}</p>
        <p>${product.unique ? '<span class="stamp">One of a kind</span>' : `<span class="fine">${product.stock} in the sample stock</span>`}</p>
        <button class="btn" type="button" data-add="${product.id}" ${disabled}>${addLabel(product) === "Add" ? "Add to cart" : addLabel(product)}</button>
        ${related.length ? `<h3>Also in ${escape(product.category)}</h3><ul>${related.map((item) => `<li><a href="#item/${item.id}">${escape(item.name)}</a> · ${money(item.price)}</li>`).join("")}</ul>` : ""}
      </div>
    </article>`,
    product.name
  );
}

function showCart() {
  const lines = cartLines();
  const sub = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const body = lines.length
    ? `${lines
        .map(
          (line) => `<div class="cart-line">
            <img src="${line.image}" alt="">
            <div>
              <strong>${escape(line.name)}</strong>
              <div class="qty">
                ${line.unique ? "" : `<button type="button" data-qty="${line.id}" data-dir="-1" aria-label="Fewer">−</button>`}
                <span>${line.qty}</span>
                ${line.unique ? "" : `<button type="button" data-qty="${line.id}" data-dir="1" aria-label="More">+</button>`}
                <button type="button" class="text-btn" data-remove="${line.id}">Remove</button>
              </div>
            </div>
            <span>${money(line.price * line.qty)}</span>
          </div>`
        )
        .join("")}
      <p><strong>Subtotal ${money(sub)}</strong></p>
      <a class="btn" href="#checkout">Checkout</a>`
    : `<p>The cart is empty. The shop is still full.</p>`;
  showPanel(`<a class="back" href="#shop">Keep browsing</a><h2>Cart</h2>${body}`, "Cart");
}

function openDates() {
  const days = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  const today = isoDate(new Date());
  let guard = 0;
  while (days.length < 6 && guard < 21) {
    const open = [0, 3, 4, 5, 6].includes(cursor.getDay());
    const late = isoDate(cursor) === today && new Date().getHours() >= 15;
    if (open && !late) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  }
  return days;
}

function dayRadiosHtml() {
  return openDates()
    .map((date) => {
      const iso = isoDate(date);
      const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
      return `<label class="choice day">
        <input type="radio" name="day" value="${iso}" ${checkout.day === iso ? "checked" : ""}>
        <span><small>${weekday}</small><strong>${date.getDate()}</strong></span>
      </label>`;
    })
    .join("");
}

function windowRadiosHtml() {
  const windows = checkout.method === "delivery" ? deliveryWindows : pickupWindows;
  return windows
    .map(
      (label) => `<label class="choice">
        <input type="radio" name="window" value="${escape(label)}" ${checkout.window === label ? "checked" : ""}>
        <span>${escape(label)}</span>
      </label>`
    )
    .join("");
}

function compute() {
  const lines = cartLines();
  const sub = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const zone = zones.find((item) => item.zip === checkout.zip);
  let fee = 0;
  if (checkout.method === "delivery" && zone) fee = sub >= freeOver ? 0 : zone.fee;
  return { lines, sub, fee, total: sub + fee, zone };
}

function syncCheckout() {
  const deliveryOn = checkout.method === "delivery";
  const fields = panel.querySelector("#delivery-fields");
  if (fields) fields.hidden = !deliveryOn;
  const { sub, fee, total, zone } = compute();
  const note = panel.querySelector("#zip-note");
  if (note) {
    if (!deliveryOn || checkout.zip.length < 5) note.hidden = true;
    else if (!zone) {
      note.hidden = false;
      note.className = "notice bad";
      note.textContent = `We don't deliver to ${checkout.zip}. Switch to pickup, or try 12534.`;
    } else {
      note.hidden = false;
      note.className = "notice";
      note.textContent = fee
        ? `${zone.town}: delivery is ${money(fee)}.`
        : `${zone.town}: delivery is free on this order.`;
      const city = panel.querySelector('[name="city"]');
      if (city) city.value = zone.town;
    }
  }
  const daysHost = panel.querySelector("#slot-days");
  if (daysHost && daysHost.dataset.ready !== "yes") {
    daysHost.dataset.ready = "yes";
    daysHost.innerHTML = dayRadiosHtml();
  }
  const windowsHost = panel.querySelector("#slot-windows");
  if (windowsHost && windowsHost.dataset.mode !== checkout.method) {
    windowsHost.dataset.mode = checkout.method;
    windowsHost.innerHTML = windowRadiosHtml();
  }
  const totals = panel.querySelector("#totals");
  if (totals) {
    totals.innerHTML = `<div><span>Subtotal</span><span>${money(sub)}</span></div>
      <div><span>${deliveryOn ? "Delivery" : "Pickup"}</span><span>${deliveryOn ? money(fee) : money(0)}</span></div>
      <div><strong>Total</strong><strong>${money(total)}</strong></div>`;
  }
}

function showCheckout() {
  if (!cartLines().length) {
    showPanel(`<a class="back" href="#shop">Back to the shop</a><h2>Checkout</h2><p>Add something before checking out.</p>`, "Checkout");
    return;
  }
  showPanel(
    `<a class="back" href="#cart">Back to the cart</a>
    <h2>Checkout</h2>
    <form id="checkout-form" novalidate>
      <fieldset>
        <legend>How should it arrive?</legend>
        <div class="choices">
          <label class="choice"><input type="radio" name="method" value="pickup" ${checkout.method !== "delivery" ? "checked" : ""}><span>Pickup at the shop</span></label>
          <label class="choice"><input type="radio" name="method" value="delivery" ${checkout.method === "delivery" ? "checked" : ""}><span>Local delivery</span></label>
        </div>
      </fieldset>
      <div class="form-grid two">
        <label class="field"><span>Name</span><input name="name" required autocomplete="name"><small class="lrx-error" data-error-for="name"></small></label>
        <label class="field"><span>Phone</span><input name="phone" required autocomplete="tel" inputmode="tel"><small class="lrx-error" data-error-for="phone"></small></label>
        <label class="field full"><span>Email</span><input name="email" required autocomplete="email" inputmode="email"><small class="lrx-error" data-error-for="email"></small></label>
      </div>
      <div id="delivery-fields" class="form-grid two">
        <label class="field"><span>Street</span><input name="address" autocomplete="street-address"><small class="lrx-error" data-error-for="address"></small></label>
        <label class="field"><span>ZIP</span><input name="zip" inputmode="numeric" maxlength="5" value="${escape(checkout.zip)}"><small class="lrx-error" data-error-for="zip"></small></label>
        <label class="field"><span>Town</span><input name="city" readonly></label>
        <p class="notice full" id="zip-note" hidden></p>
      </div>
      <fieldset>
        <legend>Day</legend>
        <div id="slot-days" class="choices days" data-group="day" tabindex="-1"></div>
        <small class="lrx-error" data-error-for="day"></small>
      </fieldset>
      <fieldset>
        <legend>Window</legend>
        <div id="slot-windows" class="choices" data-group="window" tabindex="-1"></div>
        <small class="lrx-error" data-error-for="window"></small>
      </fieldset>
      <!-- STRIPE: replace .stripe-slot with a Payment Element. Do not collect card numbers in this demo. -->
      <div class="stripe-slot" data-stripe-placeholder>
        <p class="kicker">Payment</p>
        <p>Stripe-ready placeholder. No card number is collected, and nothing is charged.</p>
        <div class="fake-card" aria-hidden="true"><span>Card</span><span>•••• 4242</span><span>Demo</span></div>
      </div>
      <div class="totals" id="totals"></div>
      <div class="form-actions"><button class="btn" type="submit">Place demo order</button></div>
      <p class="fine">The order stays in this browser so you can open it on the tracking page.</p>
    </form>`,
    "Checkout"
  );
  syncCheckout();
}

function placeOrder(form) {
  clearErrors(form);
  const lines = cartLines();
  if (!lines.length) return;
  const name = requireText(form, "name", "a name");
  const phone = requirePhone(form, "phone");
  const email = requireEmail(form, "email");
  const method = form.querySelector('input[name="method"]:checked')?.value || "pickup";
  checkout.method = method;
  let address = "";
  if (method === "delivery") {
    address = requireText(form, "address", "a street address");
    const zip = form.elements.zip.value.trim();
    checkout.zip = zip;
    if (!/^\d{5}$/.test(zip) || !zones.some((zone) => zone.zip === zip)) {
      setError(form, "zip", "Enter a ZIP we deliver to, such as 12534.");
    }
  }
  const day = requireChecked(form, "day", "Choose a day.");
  const windowLabel = requireChecked(form, "window", "Choose a window.");
  const zipOk = method !== "delivery" || zones.some((zone) => zone.zip === checkout.zip);
  if (!name || !phone || !email || !day || !windowLabel || (method === "delivery" && (!address || !zipOk))) {
    firstInvalid(form);
    return;
  }
  const { sub, fee, total, zone } = compute();
  const taken = new Set([...seedOrders, ...loadStore(ORDER_KEY, [])].map((order) => order.id));
  let id = refCode("WR");
  while (taken.has(id)) id = refCode("WR");
  const order = {
    id,
    name,
    method,
    town: zone?.town || "Hudson",
    zip: method === "delivery" ? checkout.zip : "",
    address,
    slot: `${longDate(day)} · ${windowLabel}`,
    status: "received",
    items: lines.map((line) => ({ name: line.name, qty: line.qty, price: line.price })),
    sub,
    fee,
    total,
  };
  const orders = loadStore(ORDER_KEY, []);
  orders.unshift(order);
  saveStore(ORDER_KEY, orders);
  cart = [];
  saveCart();
  checkout.day = "";
  checkout.window = "";
  location.hash = `order/${id}`;
  announce(`Order ${id} placed in this demo.`);
}

function allOrders() {
  const mine = loadStore(ORDER_KEY, []);
  const ids = new Set(mine.map((order) => order.id));
  return [...mine, ...seedOrders.filter((order) => !ids.has(order.id))];
}

function getOrder(id) {
  const order = allOrders().find((item) => item.id.toUpperCase() === id.toUpperCase());
  if (!order) return null;
  const overrides = loadStore(STATUS_KEY, {});
  return { ...order, status: overrides[order.id] || order.status };
}

function stepsFor(order) {
  return order.method === "pickup" ? pickupSteps : deliverySteps;
}

function timeline(order) {
  const steps = stepsFor(order);
  const index = steps.findIndex((step) => step.id === order.status);
  return `<ol class="timeline">${steps
    .map((step, stepIndex) => {
      const cls = stepIndex < index ? "is-done" : stepIndex === index ? "is-current" : "";
      return `<li class="${cls}"><strong>${escape(step.label)}</strong><span>${escape(step.detail)}</span></li>`;
    })
    .join("")}</ol>`;
}

function orderSummary(order) {
  const next = stepsFor(order);
  const index = next.findIndex((step) => step.id === order.status);
  const done = index === next.length - 1;
  return `<article class="card" style="background:var(--paper);border:1px solid var(--ink);padding:1rem">
    <p class="kicker">${escape(order.id)}</p>
    <h3 style="margin:0 0 .4rem;font-size:2rem">${order.status === "done" ? "All set." : "We're on it."}</h3>
    <p>${escape(order.name)} · ${order.method === "delivery" ? `delivery to ${escape(order.town)}` : "pickup at the shop"}</p>
    <p>${escape(order.slot)}</p>
    <ul>${order.items.map((item) => `<li>${item.qty} × ${escape(item.name)} · ${money(item.price * item.qty)}</li>`).join("")}</ul>
    <p><strong>${money(order.total)}</strong>${order.fee ? ` including ${money(order.fee)} delivery` : ""}</p>
    ${timeline(order)}
    <button class="btn" type="button" data-advance="${escape(order.id)}" ${done ? "disabled" : ""}>${done ? "This demo order is complete" : "Show the next update"}</button>
  </article>`;
}

function showOrder(id) {
  const order = getOrder(id);
  if (!order) {
    showPanel(`<h2>No order ${escape(id)}</h2><p>Try WR-1842, or place a demo checkout.</p>`, "Order");
    return;
  }
  showPanel(`<a class="back" href="#shop">Back to the shop</a><h2>Order ${escape(order.id)}</h2>${orderSummary(order)}`, order.id);
}

function advance(id) {
  const order = getOrder(id);
  if (!order) return;
  const steps = stepsFor(order);
  const index = steps.findIndex((step) => step.id === order.status);
  if (index < 0 || index >= steps.length - 1) return;
  const overrides = loadStore(STATUS_KEY, {});
  overrides[order.id] = steps[index + 1].id;
  saveStore(STATUS_KEY, overrides);
  announce(`${order.id} is now “${steps[index + 1].label}”.`);
}

function renderTrack(id) {
  const host = document.getElementById("track-result");
  const order = getOrder(id);
  host.innerHTML = order
    ? orderSummary(order)
    : `<p class="notice bad">No demo order under ${escape(id)}. Try WR-1842.</p>`;
}

const sections = new Set(["", "top", "about", "hours", "track", "reviews"]);

function route() {
  const hash = location.hash.replace(/^#/, "");
  if (!hash || hash === "shop") {
    showShop();
    return;
  }
  if (sections.has(hash)) {
    if (!grid.childElementCount) showShop();
    return;
  }
  if (hash.startsWith("item/")) showItem(hash.slice(5));
  else if (hash === "cart") showCart();
  else if (hash === "checkout") showCheckout();
  else if (hash.startsWith("order/")) showOrder(hash.slice(6));
  else showShop();
}

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button || button.disabled) return;
  addToCart(button.dataset.add);
  renderGrid();
});

panel.addEventListener("click", (event) => {
  const add = event.target.closest("[data-add]");
  if (add && !add.disabled) {
    addToCart(add.dataset.add);
    const id = location.hash.split("/")[1];
    if (location.hash.startsWith("#item/") && id) showItem(id);
    return;
  }
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    setQty(remove.dataset.remove, 0);
    showCart();
    return;
  }
  const qty = event.target.closest("[data-qty]");
  if (qty) {
    const row = inCart(qty.dataset.qty);
    if (row) setQty(row.id, row.qty + Number(qty.dataset.dir));
    showCart();
    return;
  }
  const step = event.target.closest("[data-advance]");
  if (step && !step.disabled) {
    advance(step.dataset.advance);
    if (location.hash.startsWith("#order/")) showOrder(step.dataset.advance);
    else renderTrack(step.dataset.advance);
  }
});

panel.addEventListener("change", (event) => {
  if (event.target.name === "method") {
    checkout.method = event.target.value;
    checkout.window = "";
    const windowsHost = panel.querySelector("#slot-windows");
    if (windowsHost) delete windowsHost.dataset.mode;
    syncCheckout();
  }
  if (event.target.name === "window") checkout.window = event.target.value;
  if (event.target.name === "day") checkout.day = event.target.value;
  if (event.target.name === "zip") {
    checkout.zip = event.target.value.trim();
    syncCheckout();
  }
});

panel.addEventListener("input", (event) => {
  if (event.target.name === "zip") {
    checkout.zip = event.target.value.trim();
    syncCheckout();
  }
});

panel.addEventListener("submit", (event) => {
  if (event.target.id !== "checkout-form") return;
  event.preventDefault();
  placeOrder(event.target);
});

document.getElementById("track-samples").innerHTML = seedOrders
  .map((order) => `<button class="btn secondary" type="button" data-track="${order.id}">${order.id}</button>`)
  .join("");

document.getElementById("track-samples").addEventListener("click", (event) => {
  const button = event.target.closest("[data-track]");
  if (!button) return;
  document.querySelector("#track-form [name=order]").value = button.dataset.track;
  renderTrack(button.dataset.track);
});

document.getElementById("track-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = event.target.elements.order.value.trim();
  if (!id) return;
  renderTrack(id);
});

document.getElementById("track-result").addEventListener("click", (event) => {
  const step = event.target.closest("[data-advance]");
  if (!step || step.disabled) return;
  advance(step.dataset.advance);
  renderTrack(step.dataset.advance);
});

mountReviews(document.getElementById("review-root"), {
  storageKey: "liferoot-reviews-wren",
  seed: starterReviews,
  title: "From the route and the counter",
  lede: "Sample notes. A review you add stays in this browser.",
});

buildFilters();
saveCart();
window.addEventListener("hashchange", route);
route();
watchReveal();
