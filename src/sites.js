/** Template registry for the switcher and the preview shell. */
export const sites = [
  {
    id: "finch",
    label: "Restaurant Template",
    name: "The Copper Finch",
    kind: "Restaurant",
    path: "restaurant/",
  },
  {
    id: "yards",
    label: "Yard Service Template",
    name: "Fieldwork Yards",
    kind: "Landscaping",
    path: "yards/",
  },
  {
    id: "halden",
    label: "Real Estate Template",
    name: "Halden & Co.",
    kind: "Real estate",
    path: "halden/",
  },
  {
    id: "rowe",
    label: "Family Law Template",
    name: "Rowe Family Counsel",
    kind: "Family law",
    path: "rowe/",
  },
  {
    id: "wren",
    label: "Vintage Store Template",
    name: "Little Wren Vintage",
    kind: "Vintage shop",
    path: "wren/",
  },
  {
    id: "daycare",
    label: "Children's Daycare",
    name: "Little Sunbeams Daycare",
    kind: "Daycare",
    path: "daycare/",
  },
];

export function rootPrefix() {
  const path = location.pathname;
  if (/\/(restaurant|yards|halden|rowe|wren|daycare)(\/|$)/.test(path)) return "../";
  return "./";
}
