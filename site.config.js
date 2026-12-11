/**
 * LIFE ROOT — edit this file.
 * The homepage reads these values. Do not put a real customer's data here.
 *
 * email          Shown in the footer and used as the mailto fallback.
 *                Real address: websitehostingroot@gmail.com
 * phone          Shown in the footer, as visitors should read it.
 * phoneTel       Digits only, with country code, for the tap-to-call link.
 *                Example: "+16318805003".
 * formEndpoint   A Formspree form URL, such as "https://formspree.io/f/abcdwxyz".
 *                Leave "" and the form opens the visitor's email app instead.
 *
 * policy         The billing and cancellation wording shown on the homepage.
 *                This is the ONE place to change it (for example, to switch
 *                back to "bills on the 1st of each month"). The same text is
 *                in index.html as a fallback for visitors without scripts;
 *                keep the two in step if you change it.
 */
export const site = {
  name: "Life Root",
  legalName: "Life Root LLC",
  city: "New York",
  email: "websitehostingroot@gmail.com",
  phone: "(631) 880-5003",
  phoneTel: "+16318805003",
  formEndpoint: "",
  policy: {
    plansIntro: "Plans renew monthly on your signup date.",
    billingTitle: "Monthly renewal",
    billing: "Plans renew monthly on your signup date. Each successful charge pays for that month.",
    cancel: "Cancel any time. There is no refund for the current month. Service continues through the paid month and ends when that month ends. Hosting and maintenance stop then.",
    faqCancel: "Yes, any time. There is no refund for the current month. Service continues through the paid month and ends when that month ends, then hosting and maintenance stop.",
  },
};
