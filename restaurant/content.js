/**
 * THE COPPER FINCH — edit this file
 * -------------------------------------------------------
 * business   name, phone, email, address
 * hours      what the page shows, and which days can be booked
 * menu       dishes, prices, categories, photos
 * gallery    photos lower on the page
 * starterReviews   fictional quotes already on the page
 *
 * days: 0 Sunday … 6 Saturday
 * start/end: hours in 24h fractions (17.5 = 5:30 pm). Last seating is before `end`.
 * Image paths are relative to this folder.
 */

export const business = {
  name: "The Copper Finch",
  phone: "(518) 555-0148",
  phoneTel: "+15185550148",
  email: "hello@copperfinch.example",
  street: "18 Partition Street",
  city: "Hudson, NY 12534",
};

export const hours = [
  { label: "Tuesday – Thursday", value: "5 – 10 pm", days: [2, 3, 4], start: 17, end: 21.5 },
  { label: "Friday & Saturday", value: "5 – 11 pm", days: [5, 6], start: 17, end: 22.5 },
  { label: "Sunday brunch", value: "10 am – 2 pm", days: [0], start: 10, end: 13.5 },
  { label: "Monday", value: "Closed", days: [] },
];

const img = (file) => `../assets/images/finch/${file}`;

export const menu = [
  { id: "olives", category: "To start", name: "Warm olives", detail: "Citrus, chili, and thyme.", price: 9, tags: ["vegetarian"] },
  { id: "bread", category: "To start", name: "Rye sourdough", detail: "Cultured butter and sea salt.", price: 8, tags: ["vegetarian"] },
  { id: "gem", category: "To start", name: "Little gem", detail: "Buttermilk dressing, dill, and radish.", price: 14, tags: ["vegetarian"], image: img("bowl.jpg"), alt: "A bowl of grains and greens with a spoon" },
  { id: "toast", category: "To start", name: "Duck liver toast", detail: "Sour cherry and a rye crumble.", price: 18, tags: [] },
  { id: "chicken", category: "From the hearth", name: "Half chicken", detail: "Glazed carrot and pan jus.", price: 32, tags: [], image: img("roast.jpg"), alt: "Sliced roast meat on a dark plate" },
  { id: "steelhead", category: "From the hearth", name: "Steelhead", detail: "Brown butter, fennel, and capers.", price: 36, tags: [], image: img("fish.jpg"), alt: "A plated fish fillet with greens" },
  { id: "cavatelli", category: "From the hearth", name: "Ricotta cavatelli", detail: "Toasted walnut and sage.", price: 26, tags: ["vegetarian"], image: img("plate.jpg"), alt: "A plated dish with herbs, seen from above" },
  { id: "burger", category: "From the hearth", name: "Dry-aged burger", detail: "Onion jam, pickles, and fries.", price: 24, tags: [] },
  { id: "potatoes", category: "Sides", name: "Crisped potatoes", detail: "Rosemary salt.", price: 9, tags: ["vegetarian"] },
  { id: "greens", category: "Sides", name: "Charred greens", detail: "Lemon and chili.", price: 10, tags: ["vegetarian"] },
  { id: "cake", category: "After", name: "Olive oil cake", detail: "Crème fraîche and citrus.", price: 12, tags: ["vegetarian"], image: img("brunch.jpg"), alt: "A brunch plate with eggs and greens" },
  { id: "chocolate", category: "After", name: "Dark chocolate pot", detail: "Sea salt and olive oil.", price: 11, tags: ["vegetarian"], image: img("dessert.jpg"), alt: "A chocolate dessert in a glass" },
];

export const gallery = [
  { src: img("hero.jpg"), alt: "A dining room with set tables and warm overhead lights" },
  { src: img("dining.jpg"), alt: "A restaurant table with plates, glasses, and shared dishes" },
  { src: img("room.jpg"), alt: "Another view of a dining room, with wood chairs and low light" },
  { src: img("bar.jpg"), alt: "Coupe glasses lined up on a bar" },
  { src: img("plate.jpg"), alt: "A finished plate with sauce and herbs" },
  { src: img("brunch.jpg"), alt: "A bright brunch plate on a marble table" },
];

export const starterReviews = [
  { name: "June P.", rating: 5, text: "The rye sourdough is the reason I drive over from Catskill.", when: "October 2026" },
  { name: "Evan L.", rating: 5, text: "We booked Sunday brunch for four and the corner table was actually ready.", when: "September 2026" },
  { name: "Marisol A.", rating: 4, text: "The chicken was excellent. Saturday night is loud, which we wanted.", when: "August 2026" },
];
