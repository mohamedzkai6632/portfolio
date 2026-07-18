const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function setYear() {
  const el = qs("#year");
  if (el) el.textContent = String(new Date().getFullYear());
}

function setupMobileNav() {
  const toggle = qs(".nav-toggle");
  const menu = qs("#nav-links");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.contains("is-open");
    setOpen(!isOpen);
  });

  // Close when clicking a link (mobile)
  menu.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    setOpen(false);
  });

  // Close when clicking outside
  document.addEventListener("click", (e) => {
    if (e.target.closest(".navbar")) return;
    setOpen(false);
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

function setupReveal() {
  const items = qsa(".reveal");
  if (!items.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.14, rootMargin: "0px 0px -10% 0px" }
  );

  items.forEach((el) => io.observe(el));
}

function setupActiveNav() {
  const links = qsa(".nav-link");
  const map = new Map();
  for (const link of links) {
    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#")) continue;
    const id = href.slice(1);
    const section = qs(`#${CSS.escape(id)}`);
    if (section) map.set(section, link);
  }
  if (!map.size) return;

  const setActive = (section) => {
    for (const link of links) link.classList.remove("is-active");
    const active = map.get(section);
    if (active) active.classList.add("is-active");
  };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target) setActive(visible.target);
    },
    { threshold: [0.25, 0.4, 0.6], rootMargin: "-20% 0px -60% 0px" }
  );

  for (const section of map.keys()) io.observe(section);
}

function setupSmoothScrollOffset() {
  // For older browsers / edge cases: ensure anchor scroll respects sticky header
  qsa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const target = qs(href);
      if (!target) return;

      e.preventDefault();
      const header = qs(".site-header");
      const headerH = header ? header.getBoundingClientRect().height : 0;
      const y = window.scrollY + target.getBoundingClientRect().top - headerH - 10;
      window.scrollTo({ top: y, behavior: "smooth" });
      history.pushState(null, "", href);
    });
  });
}

function setupContactForm() {
  const form = qs("#contact-form");
  const note = qs("#form-note");
  if (!form || !note) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    note.textContent = "Thanks! Your message is ready — connect it to a backend anytime.";
    form.reset();
  });
}

setYear();
setupMobileNav();
setupReveal();
setupActiveNav();
setupSmoothScrollOffset();
setupContactForm();
