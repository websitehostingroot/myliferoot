/**
 * FIELDWORK YARDS — edit this file
 * -------------------------------------------------------
 * Prices are per visit, in dollars, before cadence discounts and add-ons.
 * cadence.factor multiplies the visit price (0.85 = 15% off).
 * serviceZips is the sample route for the ZIP checker.
 */

export const business = {
  name: "Fieldwork Yards",
  phone: "(845) 555-0196",
  phoneTel: "+18455550196",
  email: "hello@fieldworkyards.example",
  street: "42 Spring Street",
  city: "Catskill, NY 12414",
};

const img = (file) => `../assets/images/yards/${file}`;

export const services = [
  { id: "lawn", name: "Lawn care", detail: "Mow, edge, and blow the walks clear.", icon: "lawn", prices: { court: 48, lot: 72, half: 118, acre: 190 } },
  { id: "garden", name: "Beds and garden", detail: "Weed, edge, and tidy the planted beds.", icon: "garden", prices: { court: 70, lot: 110, half: 175, acre: 280 } },
  { id: "cleanup", name: "Seasonal cleanup", detail: "Leaves, cutbacks, and a full haul-away.", icon: "cleanup", prices: { court: 160, lot: 240, half: 380, acre: 620 } },
  { id: "hardscape", name: "Hardscape consult", detail: "A site visit before any stone or gravel.", icon: "stone", prices: { court: 90, lot: 90, half: 90, acre: 120 } },
  { id: "planting", name: "Planting", detail: "Shrubs, perennials, and a watering-in.", icon: "sprout", prices: { court: 120, lot: 180, half: 260, acre: 340 } },
  { id: "water", name: "Irrigation check", detail: "Heads, leaks, and a seasonal start-up.", icon: "drop", prices: { court: 65, lot: 85, half: 110, acre: 140 } },
];

export const sizes = [
  { id: "court", label: "Courtyard", detail: "Under 2,000 sq ft" },
  { id: "lot", label: "Town lot", detail: "About a quarter acre" },
  { id: "half", label: "Half acre", detail: "House and a deep yard" },
  { id: "acre", label: "Acre or more", detail: "A long loop for the mower" },
];

export const cadence = [
  { id: "once", label: "One visit", factor: 1 },
  { id: "biweekly", label: "Every two weeks", factor: 0.92 },
  { id: "weekly", label: "Weekly", factor: 0.85 },
];

export const addons = [
  { id: "mulch", label: "Mulch the beds", price: 85 },
  { id: "haul", label: "Haul away debris", price: 45 },
];

export const windows = [
  { id: "am", label: "8–11 am" },
  { id: "mid", label: "11 am–2 pm" },
  { id: "pm", label: "2–5 pm" },
];

export const packages = [
  { name: "Keep", price: "From $72", detail: "Town-lot mow, edge, and blow. The usual visit.", featured: false },
  { name: "Beds", price: "From $110", detail: "Lawn plus the planted beds, weeded and edged.", featured: true },
  { name: "Grounds", price: "From $175", detail: "A half-acre loop with the beds included.", featured: false },
];

export const serviceZips = [
  { zip: "12534", town: "Hudson" },
  { zip: "12513", town: "Claverack" },
  { zip: "12526", town: "Germantown" },
  { zip: "12414", town: "Catskill" },
  { zip: "12015", town: "Athens" },
  { zip: "12565", town: "Philmont" },
  { zip: "12106", town: "Kinderhook" },
  { zip: "12477", town: "Saugerties" },
];

export const comparisons = [
  {
    before: img("before.jpg"),
    after: img("after.jpg"),
    beforeAlt: "A messy yard covered in fallen leaves with overgrown beds along a wooden fence",
    afterAlt: "The same yard after cleanup: freshly mowed striped lawn, leaf-free, with edged mulch beds and trimmed shrubs",
    caption: "Sample photos for the slider — swap in a client's own before and after.",
  },
  {
    before: img("before2.jpg"),
    after: img("after2.jpg"),
    beforeAlt: "An overgrown front garden bed full of weeds",
    afterAlt: "The same bed cleaned up with fresh dark mulch, a crisp edge, and trimmed shrubs",
    caption: "A second sample pair, for planting rather than lawn.",
  },
];

export const starterReviews = [
  { name: "Dana R.", rating: 5, text: "They showed up inside the window they named. That is the whole review.", when: "October 2026" },
  { name: "Owen H.", rating: 5, text: "The biweekly visit keeps the slope from getting away from us.", when: "September 2026" },
  { name: "Priya S.", rating: 5, text: "They quoted the cleanup on the porch and the bill matched it.", when: "April 2026" },
];
