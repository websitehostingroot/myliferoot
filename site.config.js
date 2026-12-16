/**
 * LIFE ROOT — edit this file.
 * The homepage reads these values. Do not put a real customer's data here.
 *
 * email          Shown in the footer and used as the mailto fallback.
 *                Real address: websitehostingroot@gmail.com
 * phone          Shown in the footer, as visitors should read it.
 * phoneTel       Digits only, with country code, for the tap-to-call link.
 *                Example: "+16318805003".
 * formEndpoint   The Formspree URL the homepage draft form POSTs to.
 *                Set it to "" and the form opens the visitor's email app instead.
 * chatEndpoint   The Cloudflare Worker URL for the Ask Life Root chat.
 *                Leave it "" and the chat button is not added to the page.
 *
 * policy         Billing and cancellation wording shown on the homepage.
 *                Plans renew on each client's signup date. The same sentences
 *                are in index.html for visitors without scripts. Keep the two
 *                in step if you change them.
 */
export const site = {
  name: "Life Root",
  legalName: "Life Root LLC",
  city: "New York",
  email: "websitehostingroot@gmail.com",
  phone: "(631) 880-5003",
  phoneTel: "+16318805003",
  formEndpoint: "https://formspree.io/f/xnpvpbre",
  chatEndpoint: "https://myliferoot-chat.myliferoot.workers.dev/chat",
  policy: {
    plansIntro: "Plans renew monthly on your signup date.",
    billingTitle: "Monthly Renewal",
    securingTitle: "Securing a Domain",
    securing: "Your website needs a domain name (like yourname.com). We encourage everyone to look on domain hosting services, such as Namecheap or GoDaddy, to see if the domain they want is available. A standard domain comes with no extra costs. Requesting an expensive or premium domain will add to your monthly costs.",
    billing: "Plans renew monthly on your signup date. Each successful charge pays for that month.",
    hoursTitle: "Monthly Work Hours",
    hours: "Standard includes 2 hours of work per month, Premium includes 6, and Premium+ includes from 7 up to 20. Hours cover updates, changes, and improvements to your website, such as new text, photos, pages, sections, or features. Time is tracked in 15-minute steps. Unused hours do not carry over to the next month. Bug fixes are always free and never count against your hours. Work beyond your monthly hours, or any changes on the Basic plan, is billed at $75 per hour, and we always tell you the estimate first. Large projects, such as a full redesign or a new online store, are quoted separately.",
    cancel: "Cancel any time. There is no refund for the current month. Service continues through the paid month and ends when that month ends. Hosting and maintenance stop then.",
    faqCancel: "Yes, any time. There is no refund for the current month. Service continues through the paid month and ends when that month ends, then hosting and maintenance stop.",
  },
};
