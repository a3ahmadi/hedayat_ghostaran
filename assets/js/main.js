"use strict";

const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#main-nav");
const servicesToggle = document.querySelector("#services-toggle");
const submenu = document.querySelector("#services-submenu");
const servicesMenu = document.querySelector(".services-menu");

function setServices(open) {
  servicesToggle.setAttribute("aria-expanded", String(open));
  submenu.hidden = !open;
}

function setNav(open) {
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "بستن منوی اصلی" : "باز کردن منوی اصلی");
  nav.classList.toggle("is-open", open);
  if (!open) setServices(false);
}

navToggle.addEventListener("click", () => {
  setNav(navToggle.getAttribute("aria-expanded") !== "true");
});

servicesToggle.addEventListener("click", () => {
  setServices(servicesToggle.getAttribute("aria-expanded") !== "true");
});

// Hover opens the desktop submenu; touch and keyboard controls stay available.
const servicesHover = window.matchMedia("(min-width: 761px) and (hover: hover) and (pointer: fine)");
servicesMenu.addEventListener("pointerenter", (event) => {
  if (servicesHover.matches && event.pointerType !== "touch") setServices(true);
});
servicesMenu.addEventListener("pointerleave", (event) => {
  if (servicesHover.matches && event.pointerType !== "touch" && !servicesMenu.contains(document.activeElement)) setServices(false);
});

servicesToggle.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    setServices(true);
    submenu.querySelector("a").focus();
  }
});

submenu.addEventListener("keydown", (event) => {
  const links = [...submenu.querySelectorAll("a")];
  const index = links.indexOf(document.activeElement);
  let next;
  if (event.key === "ArrowDown") next = (index + 1) % links.length;
  if (event.key === "ArrowUp") next = (index - 1 + links.length) % links.length;
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = links.length - 1;
  if (next !== undefined) {
    event.preventDefault();
    links[next].focus();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!submenu.hidden) {
    setServices(false);
    servicesToggle.focus();
  } else if (nav.classList.contains("is-open")) {
    setNav(false);
    navToggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!servicesMenu.contains(event.target)) setServices(false);
  if (!nav.contains(event.target) && !navToggle.contains(event.target)) setNav(false);
});

servicesMenu.addEventListener("focusout", (event) => {
  if (!servicesMenu.contains(event.relatedTarget)) setServices(false);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setNav(false));
});

window.matchMedia("(min-width: 761px)").addEventListener("change", () => setNav(false));

if (document.querySelector(".hero")) {
const hero = document.querySelector(".hero");
const slides = [...document.querySelectorAll(".hero-slide")];
const dots = [...document.querySelectorAll("[data-slide]")];
let currentSlide = 0;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const active = i === currentSlide;
    slide.classList.toggle("is-active", active);
    slide.inert = !active;
    slide.setAttribute("aria-hidden", String(!active));
    if (active) dots[i].setAttribute("aria-current", "true");
    else dots[i].removeAttribute("aria-current");
  });
  document.querySelector("#slide-status").textContent = `اسلاید ${currentSlide + 1} از ${slides.length}`;
}

document.querySelectorAll("[data-step]").forEach(button => {
  button.addEventListener("click", () => showSlide(currentSlide + Number(button.dataset.step)));
});
dots.forEach(dot => dot.addEventListener("click", () => showSlide(Number(dot.dataset.slide))));
hero.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showSlide(currentSlide + (event.key === "ArrowLeft" ? 1 : -1));
  }
});
let touchStart = null;
hero.addEventListener("touchstart", event => {
  touchStart = event.touches.length === 1 ? {x:event.touches[0].clientX, y:event.touches[0].clientY} : null;
}, {passive:true});
hero.addEventListener("touchend", event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.x;
  const dy = event.changedTouches[0].clientY - touchStart.y;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
    showSlide(currentSlide + (dx > 0 ? 1 : -1));
  }
  touchStart = null;
}, {passive:true});
hero.addEventListener("touchcancel", () => { touchStart = null; }, {passive:true});
setupAutoplay(hero, document.querySelector('[data-carousel="hero"]'), () => showSlide(currentSlide + 1));

}

// Expose existing service copy when following any of the eight menu anchors.
function revealService() {
  const id = location.hash.slice(1);
  if (!/^service-[1-8]$/.test(id)) return;
  const details = document.getElementById(id)?.querySelector("details");
  if (details) details.open = true;
}
window.addEventListener("hashchange", revealService);
revealService();

const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
const navObserver = new IntersectionObserver(entries => {
  const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
  if (!visible) return;
  sectionLinks.forEach(link => {
    if (link.hash === `#${visible.target.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  servicesToggle.classList.toggle("is-current", visible.target.id === "services");
}, {rootMargin:"-20% 0px -45% 0px", threshold:0});
["home", "services", "projects", "about", "contact"].forEach(id => document.getElementById(id) && navObserver.observe(document.getElementById(id)));

// Timers pause while reading, interacting, or viewing another browser tab.
function setupAutoplay(region, button, advance) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  let hovered = false;
  let timer;
  function update() {
    clearInterval(timer);
    button.setAttribute("aria-pressed", String(paused));
    button.textContent = paused ? "پخش خودکار" : "توقف چرخش";
    if (!paused && !hovered && !document.hidden && !region.contains(document.activeElement)) timer = setInterval(advance, 2000);
  }
  button.addEventListener("click", () => { paused = !paused; update(); });
  region.addEventListener("mouseenter", () => { hovered = true; update(); });
  region.addEventListener("mouseleave", () => { hovered = false; update(); });
  region.addEventListener("focusin", update);
  region.addEventListener("focusout", () => setTimeout(update, 0));
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", () => { paused = reduced.matches; update(); });
  update();
}
const news = document.querySelector(".news-carousel");
if (news) {
  const track = news.querySelector(".news-track");
  const cards = [...news.querySelectorAll(".news-card")];
  let index = 0;
  function renderNews(step = 0) {
    const visible = Math.max(1, Math.round((news.clientWidth + 24) / (cards[0].getBoundingClientRect().width + 24)));
    const count = cards.length - visible + 1;
    index = (index + step + count) % count;
    track.style.transform = `translateX(${index * (cards[0].getBoundingClientRect().width + 24)}px)`;
    cards.forEach((card, i) => { card.inert = i < index || i >= index + visible; card.setAttribute("aria-hidden", String(card.inert)); });
    news.querySelector(".news-count").textContent = `${index + 1} / ${count}`;
  }
  news.querySelectorAll("[data-news-step]").forEach(button => button.addEventListener("click", () => renderNews(Number(button.dataset.newsStep))));
  window.addEventListener("resize", () => renderNews());
  setupAutoplay(news, news.querySelector(".autoplay-toggle"), () => renderNews(1));
  renderNews();
}
document.querySelectorAll(".faq-item button").forEach(button => {
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    document.querySelectorAll(".faq-item").forEach(item => {
      const active = open && item.contains(button);
      item.classList.toggle("is-open", active);
      item.querySelector("button").setAttribute("aria-expanded", String(active));
      item.querySelector(".faq-answer").inert = !active;
    });
  });
});
const header = document.querySelector(".site-header");
let lastScroll = window.scrollY;
window.addEventListener("scroll", () => {
  const next = Math.max(0, window.scrollY);
  if (Math.abs(next - lastScroll) < 6) return;
  const menuOpen = nav.classList.contains("is-open") || !submenu.hidden;
  header.classList.toggle("is-hidden", next > lastScroll && next > header.offsetHeight && !menuOpen);
  lastScroll = next;
}, {passive:true});
header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); reveal.unobserve(entry.target); } });
}, {threshold:0.08});
document.querySelectorAll(".section-heading,.photo-service,.advantage,.photo-project,.know-grid,.client-logos,.faq-grid").forEach(el => { el.classList.add("reveal-ready"); reveal.observe(el); });
