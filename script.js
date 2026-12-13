// EDIT ME: fill these in. Buttons with an empty value stay hidden.
const LINKS = {
  email: "",        // "you@example.com"
  github: "",       // "https://github.com/your-username"
  linkedin: "",     // "https://www.linkedin.com/in/your-id"
  resume: "",       // "resume.pdf"
  ragProject: "",   // repo or live demo
  paper: ""         // IEEE Xplore link
};

document.querySelectorAll("[data-link]").forEach(a => {
  const key = a.dataset.link, value = LINKS[key];
  if (!value) { a.hidden = true; return; }
  a.href = key === "email" ? "mailto:" + value : value;
  if (value.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
});

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Typing headline
const words = ["full-stack apps", "FinTech software", "AI agents", "ML models"];
const typed = document.getElementById("typed");
let word = 0, length = words[0].length, deleting = true;
function type() {
  length += deleting ? -1 : 1;
  typed.textContent = words[word].slice(0, length);
  let wait = deleting ? 40 : 80;
  if (!deleting && length === words[word].length) { deleting = true; wait = 1600; }
  else if (deleting && length === 0) { deleting = false; word = (word + 1) % words.length; }
  setTimeout(type, wait);
}
if (!calm) setTimeout(type, 1600);

// Seamless marquees: a second copy follows the first
document.querySelectorAll(".marquee").forEach(m => {
  if (calm) return;
  const copy = m.firstElementChild.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  m.appendChild(copy);
});

// Project slider: arrows, dots, swipe, auto-advance
const slider = document.getElementById("slider");
const slides = [...slider.children];
const dots = document.getElementById("dots");
let current = 0, paused = false;
function go(i) {
  const n = (i + slides.length) % slides.length;
  slider.scrollTo({ left: slides[n].offsetLeft - slides[0].offsetLeft, behavior: calm ? "auto" : "smooth" });
}
function mark(i) {
  current = i;
  [...dots.children].forEach((d, n) => d.setAttribute("aria-current", n === i));
}
slides.forEach((s, i) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", "Show project " + (i + 1));
  dot.onclick = () => go(i);
  dots.appendChild(dot);
});
mark(0);
slider.addEventListener("scroll", () => mark(Math.round(slider.scrollLeft / (slides[0].offsetWidth + 20))));
document.getElementById("prev").onclick = () => go(current - 1);
document.getElementById("next").onclick = () => go(current + 1);
const projects = document.getElementById("projects");
["pointerenter", "focusin", "touchstart"].forEach(e => projects.addEventListener(e, () => paused = true, { passive: true }));
["pointerleave", "focusout"].forEach(e => projects.addEventListener(e, () => paused = false));
if (!calm) setInterval(() => { if (!paused) go(current + 1); }, 5000);

// Slide sections in as they appear
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("show"); seen.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => seen.observe(el));
}

// Scroll progress bar and timeline fill
const bar = document.getElementById("progress");
const timeline = document.getElementById("timeline");
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  const box = timeline.getBoundingClientRect();
  timeline.style.setProperty("--fill", Math.min(1, Math.max(0, (innerHeight * 0.75 - box.top) / box.height)));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Hide the contact section until at least one contact link is filled in
if (!(LINKS.email || LINKS.linkedin || LINKS.github)) {
  document.getElementById("contact").hidden = true;
  document.querySelector('nav a[href="#contact"]').hidden = true;
}
