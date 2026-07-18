/*
  Premium Portfolio Scripts
  - Loader fade on start
  - Mobile menu + smooth scrolling with sticky header offset
  - Active navbar highlighting
  - IntersectionObserver reveal animations
  - Typing effect (hero)
  - Testimonials auto slider + dots
  - Navbar background change on scroll
*/

const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function setYear() {
  const el = qs("#year");
  if (el) el.textContent = String(new Date().getFullYear());
}

function setupLoader() {
  const loader = qs("#loader");
  if (!loader) return;

  // Small delay for a premium feel and to avoid "flash"
  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("is-hidden"), 450);
  });
}

function setupNavbarScroll() {
  const header = qs(".site-header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function setupThemeToggle() {
  const root = document.documentElement;
  const btn = qs("#theme-toggle");
  if (!btn) return;

  const stored = localStorage.getItem("theme");
  const prefersLight =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;

  const initial = stored || (prefersLight ? "light" : "dark");
  root.setAttribute("data-theme", initial);

  const toggle = () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  };

  btn.addEventListener("click", toggle);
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

  menu.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    setOpen(false);
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest(".navbar")) return;
    setOpen(false);
  });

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
        // Animate any progress bars inside the revealed block
        qsa(".bar__fill", entry.target).forEach((fill) => {
          const v = fill.getAttribute("data-progress");
          if (v) fill.style.width = `${Number(v)}%`;
        });
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.14, rootMargin: "0px 0px -10% 0px" }
  );

  items.forEach((el) => io.observe(el));
}

function setupHeroParticles() {
  const host = qs("#hero-particles");
  if (!host) return;

  const count = 18;
  const rnd = (min, max) => Math.random() * (max - min) + min;

  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "particle";

    const left = rnd(10, 90);
    const top = rnd(10, 90);
    const size = rnd(4, 8);
    const dur = rnd(5.8, 10.5);

    p.style.left = `${left}%`;
    p.style.top = `${top}%`;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.setProperty("--dur", `${dur}s`);
    p.style.setProperty("--s", `${rnd(0.8, 1.25)}`);
    p.style.setProperty("--x0", `${rnd(-12, 12)}px`);
    p.style.setProperty("--y0", `${rnd(-10, 10)}px`);
    p.style.setProperty("--x1", `${rnd(-40, 40)}px`);
    p.style.setProperty("--y1", `${rnd(-160, -90)}px`);
    p.style.animationDelay = `${rnd(0, 3.5)}s`;

    host.appendChild(p);
  }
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

function setupTyping() {
  const el = qs("#typing-text");
  if (!el) return;

  const phrases = ["beautiful interfaces.", "scalable web apps.", "smooth user experiences."];
  const typeSpeed = 55;
  const deleteSpeed = 32;
  const pause = 900;

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const phrase = phrases[phraseIndex];
    const next = deleting ? phrase.slice(0, charIndex - 1) : phrase.slice(0, charIndex + 1);
    el.textContent = next;

    charIndex = next.length;

    if (!deleting && charIndex === phrase.length) {
      deleting = true;
      setTimeout(tick, pause);
      return;
    }

    if (deleting && charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setTimeout(tick, 320);
      return;
    }

    setTimeout(tick, deleting ? deleteSpeed : typeSpeed);
  };

  tick();
}

function setupTestimonials() {
  const track = qs("#testimonial-track");
  const dotsWrap = qs("#testimonial-dots");
  if (!track || !dotsWrap) return;

  const dots = qsa(".dot", dotsWrap);
  const slideCount = dots.length;
  if (slideCount <= 1) return;

  let index = 0;
  let timer = null;

  const setIndex = (i) => {
    index = (i + slideCount) % slideCount;
    track.style.transform = `translateX(${-index * 100}%)`;
    dots.forEach((d) => d.classList.remove("is-active"));
    dots[index]?.classList.add("is-active");
  };

  const start = () => {
    stop();
    timer = window.setInterval(() => setIndex(index + 1), 4200);
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      setIndex(i);
      start();
    });
  });

  // Pause on hover (desktop)
  track.addEventListener("mouseenter", stop);
  track.addEventListener("mouseleave", start);

  setIndex(0);
  start();
}

function setupContactForm() {
  const form = qs("#contact-form");
  const note = qs("#form-note");
  if (!form || !note) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    note.textContent = "Message saved locally (demo). Connect a backend to send emails.";
    form.reset();
  });
}

setYear();
setupLoader();
setupNavbarScroll();
setupThemeToggle();
setupMobileNav();
setupReveal();
setupActiveNav();
setupSmoothScrollOffset();
setupTyping();
setupHeroParticles();
setupTestimonials();
setupContactForm();

