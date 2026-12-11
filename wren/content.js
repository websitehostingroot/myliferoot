/**
 * LITTLE WREN VINTAGE — edit this file
 * -------------------------------------------------------
 * products     the catalog (price, category, era, stock)
 * zones        delivery ZIPs, town names, and fees
 * freeOver     order subtotal that waives delivery
 * hours        shown on the page
 * seedOrders   sample orders for the tracking demo (ids WR-1842, WR-1790, WR-1714)
 * starterReviews
 *
 * unique: true means one of a kind (quantity stays at 1).
 * STRIPE: the checkout page has a placeholder block. No card data is collected.
 */

export const business = {
  name: "Little Wren Vintage",
  phone: "(518) 555-0133",
  phoneTel: "+15185550133",
  email: "hello@littlewren.example",
  street: "14 Warren Street",
  city: "Hudson, NY 12534",
};

export const hours = [
  { label: "Wednesday – Saturday", value: "11 am – 6 pm" },
  { label: "Sunday", value: "11 am – 4 pm" },
  { label: "Monday & Tuesday", value: "Closed" },
];

export const freeOver = 150;

export const zones = [
  { zip: "12534", town: "Hudson", fee: 9 },
  { zip: "12513", town: "Claverack", fee: 12 },
  { zip: "12526", town: "Germantown", fee: 12 },
  { zip: "12414", town: "Catskill", fee: 14 },
  { zip: "12015", town: "Athens", fee: 14 },
  { zip: "12565", town: "Philmont", fee: 16 },
];

export const deliveryWindows = ["12–2 pm", "2–4 pm", "4–6 pm"];
export const pickupWindows = ["11 am–1 pm", "1–3 pm", "3–5 pm"];

const img = (file) => `../assets/images/wren/${file}`;

export const products = [
  { id: "sideboard", name: "Walnut sideboard", price: 640, category: "Furniture", era: "1960s", unique: true, stock: 1, image: img("dresser.jpg"), alt: "A wooden dresser with simple drawers", detail: "1964, from a house on Union Street. The long drawer sticks a little in August." },
  { id: "chair", name: "Olive wool lounge chair", price: 380, category: "Furniture", era: "1970s", unique: true, stock: 1, image: img("chair.jpg"), alt: "A low modern lounge chair", detail: "Reupholstered once. The frame is sound and the seat is deep." },
  { id: "sofa", name: "Teal three-seat sofa", price: 720, category: "Furniture", era: "1960s", unique: true, stock: 1, image: img("sofa.jpg"), alt: "A teal mid-century sofa", detail: "It sits low. Measure the stair — it will not fold." },
  { id: "table", name: "Oak dining table", price: 890, category: "Furniture", era: "1950s", unique: true, stock: 1, image: img("table.jpg"), alt: "A wooden table with a small plant on top", detail: "Seats six without the leaf. The leaf is in the shop basement." },
  { id: "coat", name: "Wool chore coat", price: 128, category: "Clothing", era: "1970s", unique: true, stock: 1, image: img("coat.jpg"), alt: "A dark jacket", detail: "Size medium. A mended cuff, done neatly." },
  { id: "dress", name: "Cotton day dress", price: 86, category: "Clothing", era: "1980s", unique: true, stock: 1, image: img("dress.jpg"), alt: "A light cotton dress on a model, outdoors", detail: "Small. There is a faint mend at the hem." },
  { id: "shirts", name: "Washed cotton shirts", price: 48, category: "Clothing", era: "1980s", unique: false, stock: 4, image: img("shirt.jpg"), alt: "A stack of folded light shirts", detail: "Sold as a pair. Soft from years of washing." },
  { id: "bowl", name: "Stoneware mixing bowl", price: 42, category: "Kitchen", era: "1970s", unique: true, stock: 1, image: img("bowl.jpg"), alt: "A handmade ceramic bowl", detail: "Holds a salad for four, or a dozen eggs." },
  { id: "teapot", name: "Cream enamel teapot", price: 36, category: "Kitchen", era: "1960s", unique: true, stock: 1, image: img("teapot.jpg"), alt: "A small ceramic teapot", detail: "No chips on the spout. The lid sits true." },
  { id: "lamp", name: "Milk-glass lamp", price: 92, category: "Lighting", era: "1950s", unique: true, stock: 1, image: img("lamp.jpg"), alt: "A table lamp with a pale shade", detail: "Rewired in the shop. The bulb is not included." },
  { id: "pendant", name: "Brass pendant", price: 74, category: "Lighting", era: "1970s", unique: true, stock: 1, image: img("pendant.jpg"), alt: "A hanging pendant light", detail: "Eight-foot cord and hardware for a standard box." },
  { id: "guides", name: "Field guides, set of three", price: 34, category: "Paper", era: "1960s", unique: true, stock: 1, image: img("books.jpg"), alt: "Books standing in a row on a shelf", detail: "Birds, trees, and a battered wildflower guide." },
  { id: "cards", name: "Shop postcards", price: 12, category: "Paper", era: "1990s", unique: false, stock: 20, image: img("store.jpg"), alt: "Inside a small shop with clothing on display", detail: "A set of eight, from June's photographs of the room." },
];

export const deliverySteps = [
  { id: "received", label: "Order received", detail: "June has the ticket." },
  { id: "packed", label: "Packed at the shop", detail: "Wrapped and waiting by the door." },
  { id: "out", label: "Out for delivery", detail: "Ellis is on the afternoon route." },
  { id: "done", label: "Delivered", detail: "Left with the household." },
];

export const pickupSteps = [
  { id: "received", label: "Order received", detail: "June has the ticket." },
  { id: "packed", label: "Packed at the shop", detail: "Wrapped and labeled with your name." },
  { id: "ready", label: "Ready for pickup", detail: "At the counter during open hours." },
  { id: "done", label: "Picked up", detail: "Signed out of the book." },
];

export const seedOrders = [
  {
    id: "WR-1842",
    name: "Greta J.",
    method: "delivery",
    town: "Hudson",
    zip: "12534",
    address: "18 Partition Street",
    slot: "Thursday · 2–4 pm",
    status: "out",
    items: [{ name: "Milk-glass lamp", qty: 1, price: 92 }],
    sub: 92,
    fee: 9,
    total: 101,
  },
  {
    id: "WR-1790",
    name: "Tom B.",
    method: "pickup",
    town: "Hudson",
    zip: "",
    address: "",
    slot: "Saturday · 1–3 pm",
    status: "ready",
    items: [{ name: "Wool chore coat", qty: 1, price: 128 }],
    sub: 128,
    fee: 0,
    total: 128,
  },
  {
    id: "WR-1714",
    name: "Nina S.",
    method: "delivery",
    town: "Catskill",
    zip: "12414",
    address: "4 Sample Street",
    slot: "Sunday · 12–2 pm",
    status: "done",
    items: [{ name: "Field guides, set of three", qty: 1, price: 34 }, { name: "Shop postcards", qty: 2, price: 12 }],
    sub: 58,
    fee: 14,
    total: 72,
  },
];

export const starterReviews = [
  { name: "Greta J.", rating: 5, text: "The sideboard fit the alcove. They brought it over on Thursday, inside the window.", when: "November 2026" },
  { name: "Tom B.", rating: 5, text: "The lamp was packed properly. Pickup was ready when they said it would be.", when: "October 2026" },
  { name: "Nina S.", rating: 4, text: "I ordered the postcards for the counter and collected them the same week.", when: "September 2026" },
];
