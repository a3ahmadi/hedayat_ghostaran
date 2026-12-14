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
