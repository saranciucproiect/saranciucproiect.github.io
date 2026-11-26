
"use strict";

const hero = document.querySelector(".hero-video");
if (hero) {
  const control = document.querySelector(".hero-bar button");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const smallScreen = matchMedia("(max-width: 767px)");
  const connection = navigator.connection;
  let pausedByUser = false;

  function syncButton() {
    control.textContent = hero.paused ? control.dataset.play : control.dataset.pause;
  }

  function playHero() {
    hero.play().catch(() => {
      hero.classList.remove("ready");
      syncButton();
    });
  }

  function updateHero() {
    const showVideo = !reduceMotion.matches && !smallScreen.matches && !connection?.saveData;
    control.hidden = !showVideo;
    if (!showVideo && hero.hasAttribute("src")) {
      hero.pause();
      hero.classList.remove("ready");
      hero.removeAttribute("src");
      hero.load();
    } else if (showVideo && !hero.hasAttribute("src")) {
      hero.src = hero.dataset.src;
      if (!pausedByUser) playHero();
    }
  }

  hero.addEventListener("playing", () => {
    hero.classList.add("ready");
    syncButton();
  });
  hero.addEventListener("pause", syncButton);
  hero.addEventListener("error", () => {
    hero.classList.remove("ready");
    control.hidden = true;
  });
  control.addEventListener("click", () => {
    pausedByUser = !hero.paused;
    if (pausedByUser) hero.pause();
    else playHero();
  });
  reduceMotion.addEventListener("change", updateHero);
  smallScreen.addEventListener("change", updateHero);
  connection?.addEventListener("change", updateHero);
  updateHero();
}

for (const frame of document.querySelectorAll("[data-video]")) {
  frame.querySelector("button").addEventListener("click", () => {
    const video = document.createElement("iframe");
    const params = new URLSearchParams({ autoplay: "1", start: frame.dataset.start });
    video.src = "https://www.youtube-nocookie.com/embed/" + frame.dataset.video + "?" + params;
    video.title = frame.dataset.title;
    video.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    video.allowFullscreen = true;
    frame.replaceChildren(video);
    video.focus();
  });
}

const lightbox = document.querySelector(".lightbox");
if (lightbox && typeof lightbox.showModal === "function") {
  const image = lightbox.querySelector("img");
  const heading = lightbox.querySelector("strong");
  const description = lightbox.querySelector("p");
  const close = lightbox.querySelector("[data-close]");
  let images = [];
  let index = 0;
  let trigger;

  function show(offset = 0) {
    index = (index + offset + images.length) % images.length;
    const link = images[index];
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    heading.textContent = image.alt;
    const caption = link.closest("figure").querySelector("figcaption p");
    description.textContent = (index + 1) + " / " + images.length + (caption ? " · " + caption.textContent : "");
  }

  for (const gallery of document.querySelectorAll("[data-gallery]")) {
    const links = Array.from(gallery.querySelectorAll(".gallery-image"));
    links.forEach((link, position) => link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      images = links;
      index = position;
      show();
      lightbox.showModal();
      close.focus();
    }));
  }

  close.addEventListener("click", () => lightbox.close());
  lightbox.querySelector("[data-prev]").addEventListener("click", () => show(-1));
  lightbox.querySelector("[data-next]").addEventListener("click", () => show(1));
  lightbox.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") show(1);
    if (event.key === "ArrowLeft") show(-1);
  });
  lightbox.addEventListener("click", event => {
    if (event.target !== lightbox) return;
    const bounds = lightbox.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) lightbox.close();
  });
  lightbox.addEventListener("close", () => trigger?.focus());
}

const mainNav = document.querySelector(".main-nav");
if (mainNav) {
  const button = document.createElement("button");
  const label = { ro: "Meniu", en: "Menu", ru: "Меню" };
  button.type = "button";
  button.className = "menu-toggle";
  button.textContent = label[document.documentElement.lang];
  mainNav.id = "main-navigation";
  button.setAttribute("aria-controls", mainNav.id);
  button.setAttribute("aria-expanded", "false");
  mainNav.before(button);
  button.addEventListener("click", () => {
    button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") === "false"));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && button.offsetWidth && button.getAttribute("aria-expanded") === "true") {
      button.setAttribute("aria-expanded", "false");
      button.focus();
    }
  });
}
