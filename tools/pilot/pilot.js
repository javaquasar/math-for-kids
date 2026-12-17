/* global document, window */
const visits = [...document.querySelectorAll(".visit")];
const links = [...document.querySelectorAll(".visit-link")];
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const controls = document.querySelector("#prompt-controls");
const stopNotice = document.querySelector("#stop-notice");
const current = document.querySelector("#prompt-current");
const total = document.querySelector("#prompt-total");

let visit = 0;
let step = 0;
let stopped = false;

function show(moveFocus) {
  const prompts = visits[visit].querySelectorAll("[data-prompt]");
  for (const [index, section] of visits.entries()) {
    section.hidden = stopped || index !== visit;
    for (const [position, prompt] of [...section.querySelectorAll("[data-prompt]")].entries()) {
      prompt.hidden = stopped || index !== visit || position !== step;
    }
    if (index === visit) links[index].setAttribute("aria-current", "location");
    else links[index].removeAttribute("aria-current");
  }
  previous.disabled = step === 0;
  next.disabled = step === prompts.length - 1;
  controls.hidden = stopped;
  stopNotice.hidden = !stopped;
  current.textContent = step + 1;
  total.textContent = prompts.length;
  if (moveFocus) {
    const target = stopped ? document.querySelector("#stopped") : prompts[step].querySelector("h3");
    target.focus();
  }
}

function openVisit(moveFocus) {
  visit = Math.max(0, links.findIndex(link => link.hash === window.location.hash));
  step = 0;
  stopped = false;
  show(moveFocus);
}

for (const link of links) {
  link.addEventListener("click", event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash === link.hash) openVisit(true);
    else window.location.hash = link.hash;
  });
}

previous.addEventListener("click", () => { step--; show(true); });
next.addEventListener("click", () => { step++; show(true); });
document.querySelector("#stop").addEventListener("click", () => { stopped = true; show(true); });
document.querySelector("#resume").addEventListener("click", () => { stopped = false; show(true); });
document.querySelector("#print").addEventListener("click", () => window.print());
window.addEventListener("hashchange", () => openVisit(true));
openVisit(false);
