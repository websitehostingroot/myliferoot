import { business, consultTimes, hours, starterReviews } from "./content.js";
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
  mountReviews,
  refCode,
  renderHours,
  requireChecked,
  requireEmail,
  requirePhone,
  requireText,
  saveStore,
  setError,
  upcomingDays,
  watchReveal,
} from "../src/widgets.js";

const HOLD_KEY = "liferoot-holds-rowe";
let holds = new Set(loadStore(HOLD_KEY, []));

bindBusiness(business);
closeSectionMenus();
renderHours(document.getElementById("hours-list"), hours);

const consultForm = document.getElementById("consult-form");
const consultSuccess = document.getElementById("consult-success");
const isWeekday = (date) => date.getDay() !== 0 && date.getDay() !== 6;

document.getElementById("consult-days").innerHTML = dayRadios("date", upcomingDays(14, isWeekday));

function renderTimes() {
  const iso = consultForm.elements.date?.value;
  const host = document.getElementById("consult-times");
  if (!iso) {
    host.innerHTML = `<p class="fine">Choose a day to see open times.</p>`;
    return;
  }
  host.innerHTML = choiceRadios(
    "time",
    consultTimes.map((time) => ({
      value: time,
      label: holds.has(`${iso}|${time}`) ? `${time} · held` : time,
      disabled: holds.has(`${iso}|${time}`),
    }))
  );
}

renderTimes();
consultForm.addEventListener("change", (event) => {
  if (event.target.name === "date") renderTimes();
});

consultForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(consultForm);
  const date = requireChecked(consultForm, "date", "Choose a day.");
  const time = requireChecked(consultForm, "time", "Choose an open time.");
  const name = requireText(consultForm, "name", "a name");
  const phone = requirePhone(consultForm, "phone");
  const email = requireEmail(consultForm, "email");
  if (!date || !time || !name || !phone || !email) {
    firstInvalid(consultForm);
    return;
  }
  const key = `${date}|${time}`;
  if (holds.has(key)) {
    setError(consultForm, "time", "That time was just held. Pick another.");
    renderTimes();
    return;
  }
  holds.add(key);
  saveStore(HOLD_KEY, [...holds]);
  const matter = consultForm.elements.matter.value;
  const code = refCode("RC");
  consultForm.hidden = true;
  consultSuccess.hidden = false;
  consultSuccess.innerHTML = `
    <p class="kicker">Consultation ${escape(code)}</p>
    <h3>The time is held in this demo.</h3>
    <p>${escape(longDate(date))} at ${escape(time)}</p>
    <p>${escape(name)} · ${escape(matter)}</p>
    <p class="fine">Helen does not have this request. Booking is not a representation.</p>
    <button class="btn" type="button" id="another-consult">Book another time</button>`;
  consultSuccess.tabIndex = -1;
  consultSuccess.focus();
  announce(`Consultation ${code} held in this browser.`);
});

consultSuccess.addEventListener("click", (event) => {
  if (event.target.id !== "another-consult") return;
  consultForm.hidden = false;
  consultSuccess.hidden = true;
  consultForm.reset();
  renderTimes();
});

document.getElementById("clear-holds").addEventListener("click", () => {
  holds = new Set();
  saveStore(HOLD_KEY, []);
  renderTimes();
  announce("Demo holds cleared.");
});

const intake = document.getElementById("intake-form");
const intakeSuccess = document.getElementById("intake-success");
intake.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(intake);
  const name = requireText(intake, "name", "your name");
  const phone = requirePhone(intake, "phone");
  const email = requireEmail(intake, "email");
  const county = requireText(intake, "county", "a county");
  const story = requireText(intake, "story", "a short note");
  const ack = intake.elements.ack.checked;
  if (!ack) setError(intake, "ack", "Please confirm this does not create a legal relationship.");
  if (!name || !phone || !email || !county || !story || story.length < 8 || !ack) {
    if (story && story.length < 8) setError(intake, "story", "Write at least a sentence, or say you would rather talk.");
    firstInvalid(intake);
    return;
  }
  const code = refCode("RI");
  const first = name.split(/\s+/)[0];
  intake.hidden = true;
  intakeSuccess.hidden = false;
  intakeSuccess.innerHTML = `
    <p class="kicker">Intake ${escape(code)}</p>
    <h3>Thank you, ${escape(first)}.</h3>
    <p>The sample office would review a note about ${escape(intake.elements.matter.value.toLowerCase())} in ${escape(county)} County. The story you typed is not shown back here, and it was not uploaded.</p>
    <p class="fine">Reference ${escape(code)}. This is not a legal relationship. Clear the browser's site data to erase the demo.</p>
    <button class="btn" type="button" id="another-intake">Write another intake</button>`;
  intakeSuccess.tabIndex = -1;
  intakeSuccess.focus();
  announce("Intake saved only as a confirmation on this page.");
});

intakeSuccess.addEventListener("click", (event) => {
  if (event.target.id !== "another-intake") return;
  intake.reset();
  intake.hidden = false;
  intakeSuccess.hidden = true;
});

mountReviews(document.getElementById("review-root"), {
  storageKey: "liferoot-reviews-rowe",
  seed: starterReviews,
  title: "Notes from clients",
  lede: "Fictional samples for the template. A note you add stays in this browser.",
});

watchReveal();
