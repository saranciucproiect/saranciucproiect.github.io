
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

const localVideoHelp = {
  ro: "Pentru redare în pagină, deschide site-ul prin HTTP sau HTTPS. Poți folosi și linkul YouTube.",
  en: "Open the site over HTTP or HTTPS to play this video in the page. You can also use the YouTube link.",
  ru: "Для просмотра в странице откройте сайт по HTTP или HTTPS. Также можно воспользоваться ссылкой на YouTube."
};

for (const frame of document.querySelectorAll("[data-video]")) {
  const play = frame.querySelector(".play");
  const help = frame.nextElementSibling?.querySelector("span");

  if (location.protocol === "file:" && help) {
    help.setAttribute("role", "status");
  }

  play.addEventListener("click", () => {
    if (location.protocol === "file:") {
      if (help) help.textContent = localVideoHelp[document.documentElement.lang] ?? localVideoHelp.en;
      return;
    }

    const video = document.createElement("iframe");
    const params = new URLSearchParams({ autoplay: "1", playsinline: "1" });
    if (frame.dataset.start && frame.dataset.start !== "0") params.set("start", frame.dataset.start);
    video.referrerPolicy = "strict-origin-when-cross-origin";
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

  if (document.fullscreenEnabled) {
    const content = document.createElement("div");
    content.className = "lightbox-content";
    content.append(...lightbox.children);
    lightbox.append(content);
    const labels = {
      ro: ["Ecran complet", "Ieși din ecran complet"],
      en: ["Full screen", "Exit full screen"],
      ru: ["Полный экран", "Выйти из полноэкранного режима"]
    };
    const [enter, exit] = labels[document.documentElement.lang];
    const full = document.createElement("button");
    full.type = "button";
    full.className = "lightbox-fullscreen";
    full.textContent = "⛶";
    full.setAttribute("aria-label", enter);
    close.before(full);
    full.addEventListener("click", () => {
      const change = document.fullscreenElement === content
        ? document.exitFullscreen()
        : content.requestFullscreen();
      change.catch(() => {});
    });
    document.addEventListener("fullscreenchange", () => {
      full.setAttribute("aria-label", document.fullscreenElement === content ? exit : enter);
    });
    lightbox.addEventListener("close", () => {
      if (document.fullscreenElement === content) document.exitFullscreen().catch(() => {});
    });
  }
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

const menu = document.querySelector(".menu-toggle");
if (menu) {
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") === "false"));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.offsetWidth && menu.getAttribute("aria-expanded") === "true") {
      menu.setAttribute("aria-expanded", "false");
      menu.focus();
    }
  });
}

const language = document.documentElement.lang;
const compactStudy = matchMedia("(max-width: 767px)");
const studyGroups = document.querySelectorAll(".study-group");
function updateStudyGroups() {
  for (const group of studyGroups) group.open = !compactStudy.matches || group === studyGroups[0];
}
compactStudy.addEventListener("change", updateStudyGroups);
updateStudyGroups();

if (lightbox) {
  let start;
  lightbox.querySelector("img").addEventListener("touchstart", event => {
    start = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : null;
  }, { passive: true });
  lightbox.querySelector("img").addEventListener("touchend", event => {
    if (!start || event.touches.length) { start = null; return; }
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      lightbox.querySelector(dx < 0 ? "[data-next]" : "[data-prev]").click();
    }
  }, { passive: true });
  lightbox.querySelector("img").addEventListener("touchcancel", () => { start = null; }, { passive: true });
}

const copyEmail = document.querySelector("[data-copy-email]");
if (copyEmail) {
  copyEmail.hidden = false;
  copyEmail.addEventListener("click", async () => {
    const status = document.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText(copyEmail.dataset.copyEmail);
      status.textContent = copyEmail.dataset.success;
    } catch {
      status.textContent = copyEmail.dataset.fallback;
      const address = document.querySelector(".mail");
      const selection = getSelection();
      if (!address || !selection) return;

      const range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);

      try {
        if (document.execCommand("copy")) status.textContent = copyEmail.dataset.success;
      } catch {
        // Keep the address selected for manual copying.
      }
    }
  });
}

const backTop = document.createElement("a");
const backTopLabels = { ro: "Înapoi sus", en: "Back to top", ru: "В начало страницы" };
backTop.className = "back-top";
backTop.href = "#";
backTop.textContent = "↑";
backTop.setAttribute("aria-label", backTopLabels[language]);
backTop.hidden = true;
document.body.append(backTop);
addEventListener("scroll", () => { backTop.hidden = scrollY < 600; }, { passive: true });

const profileFilm = document.querySelector(".profile-film");
if (profileFilm) {
  const automaticPlayback = matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
  function updateProfilePlayback() {
    if (automaticPlayback.matches && !navigator.connection?.saveData) {
      profileFilm.play().catch(() => {});
    } else {
      profileFilm.pause();
    }
  }
  automaticPlayback.addEventListener("change", updateProfilePlayback);
  updateProfilePlayback();
}

const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector(".form-status");
  const honeypot = contactForm.elements.namedItem("_gotcha");
  let sending = false;

  contactForm.addEventListener("input", () => {
    if (!sending) status.textContent = "";
  });

  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (sending || honeypot.value.trim()) return;

    sending = true;
    submitButton.disabled = true;
    status.textContent = contactForm.dataset.pending;
    const payload = new FormData(contactForm);
    const fields = contactForm.querySelectorAll(".form-field input, .form-field textarea");
    for (const field of fields) field.readOnly = true;

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(15000)
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok === true) {
        contactForm.reset();
        status.textContent = contactForm.dataset.success;
      } else if (response.status === 429) {
        status.textContent = contactForm.dataset.rateLimit;
      } else {
        status.textContent = contactForm.dataset.error;
      }
    } catch {
      status.textContent = contactForm.dataset.networkError;
    } finally {
      for (const field of fields) field.readOnly = false;
      sending = false;
      submitButton.disabled = false;
    }
  });
  submitButton.disabled = false;
}
