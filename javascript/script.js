const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const menuToggle = document.querySelector(".menu-toggle");
const navbar = document.querySelector(".navbar");
const navLinks = document.querySelector(".nav-links");
let themeTransitionTimeout;

function fillSkillCarousels() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".skill-lane").forEach((lane) => {
    const track = lane.querySelector(".skills-track");
    const sequence = track.querySelector(".skill-sequence");
    const sourceGroup = sequence.querySelector(".skill-group:not([data-skill-copy])");

    lane.classList.remove("is-ready");
    track.querySelectorAll(".skill-sequence[aria-hidden='true']").forEach((copy) => copy.remove());
    sequence.querySelectorAll("[data-skill-copy]").forEach((copy) => copy.remove());

    if (prefersReducedMotion) return;

    const laneWidth = lane.clientWidth;
    const groupWidth = sourceGroup.getBoundingClientRect().width;
    if (!laneWidth || !groupWidth) return;

    const sequenceGap = Number.parseFloat(window.getComputedStyle(sequence).gap) || 0;
    const groupCount = Math.ceil((laneWidth + sequenceGap) / (groupWidth + sequenceGap));
    for (let index = 1; index < groupCount; index += 1) {
      const copy = sourceGroup.cloneNode(true);
      copy.dataset.skillCopy = "true";
      copy.setAttribute("aria-hidden", "true");
      sequence.append(copy);
    }

    const loopCopy = sequence.cloneNode(true);
    loopCopy.setAttribute("aria-hidden", "true");
    track.append(loopCopy);
    lane.classList.add("is-ready");
  });
}

fillSkillCarousels();

let skillCarouselResizeFrame = 0;
window.addEventListener("resize", () => {
  window.cancelAnimationFrame(skillCarouselResizeFrame);
  skillCarouselResizeFrame = window.requestAnimationFrame(() => {
    skillCarouselResizeFrame = 0;
    fillSkillCarousels();
  });
});

window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", fillSkillCarousels);

function setTheme(isDarkMode) {
  const root = document.documentElement;
  const isThemeChange = (root.dataset.theme === "dark") !== isDarkMode;
  if (isThemeChange) {
    window.clearTimeout(themeTransitionTimeout);
    root.classList.add("theme-switching");
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      themeIcon.classList.remove("is-changing");
      themeIcon.offsetWidth;
      themeIcon.classList.add("is-changing");
    }
  }
  root.dataset.theme = isDarkMode ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDarkMode));
  themeToggle.setAttribute("aria-label", isDarkMode ? "Switch to light mode" : "Switch to dark mode");
  if (isThemeChange) {
    themeTransitionTimeout = window.setTimeout(() => {
      root.classList.remove("theme-switching");
    }, 260);
  }
}

themeIcon.addEventListener("animationend", () => {
  themeIcon.classList.remove("is-changing");
});

setTheme(document.documentElement.dataset.theme === "dark");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  navLinks.classList.toggle("is-open", isOpen);
}

const sectionNavLinks = [...navLinks.querySelectorAll("a[href^='#']")]
  .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
  .filter(({ section }) => section);
let activeNavFrame = 0;

function updateActiveNavLink() {
  activeNavFrame = 0;
  const activationLine = navbar.offsetHeight + (window.innerHeight - navbar.offsetHeight) * 0.35;
  const isAtPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const currentSectionLink = isAtPageEnd
    ? sectionNavLinks[sectionNavLinks.length - 1]?.link
    : [...sectionNavLinks]
        .reverse()
        .find(({ section }) => section.getBoundingClientRect().top <= activationLine)?.link;

  sectionNavLinks.forEach(({ link }) => {
    const isActive = link === currentSectionLink;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function scheduleActiveNavUpdate() {
  if (activeNavFrame) return;
  activeNavFrame = window.requestAnimationFrame(updateActiveNavLink);
}

updateActiveNavLink();
window.addEventListener("scroll", scheduleActiveNavUpdate, { passive: true });
window.addEventListener("resize", scheduleActiveNavUpdate);

themeToggle.addEventListener("click", () => {
  const isDarkMode = document.documentElement.dataset.theme !== "dark";
  setTheme(isDarkMode);
  localStorage.setItem("theme", isDarkMode ? "dark" : "light");
});

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

const profilePortrait = document.querySelector(".home-portrait");
const homeDescription = document.querySelector("#home-description");
const homeTitle = document.querySelector(".home-copy h1");
const portraitFront = profilePortrait.querySelector(".home-portrait-front");
const portraitBack = profilePortrait.querySelector(".home-portrait-back");
const defaultHomeDescription = homeDescription.textContent;
const defaultHomeTitle = homeTitle.textContent;

profilePortrait.addEventListener("click", () => {
  const isQrVisible = profilePortrait.classList.toggle("is-qr");
  profilePortrait.setAttribute("aria-pressed", String(isQrVisible));
  profilePortrait.setAttribute("aria-label", isQrVisible ? "Show portrait" : "Show QR code");
  portraitFront.setAttribute("aria-hidden", String(isQrVisible));
  portraitBack.setAttribute("aria-hidden", String(!isQrVisible));
  homeDescription.textContent = isQrVisible ? "pang meryenda lang po" : defaultHomeDescription;
  homeTitle.textContent = isQrVisible ? "CASH G" : defaultHomeTitle;
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
  }
});

// Scroll reveal animation
const revealElements = document.querySelectorAll(".scroll-reveal");
if ("IntersectionObserver" in window && revealElements.length > 0) {
  document.documentElement.classList.add("js-scroll-reveal");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15
  });

  revealElements.forEach((el) => revealObserver.observe(el));
}

// Copy the email when its address is clicked.
const copyBtn = document.getElementById("copyEmailBtn");
const copyTooltip = document.getElementById("copyTooltip");
let copyStatusTimeout;
if (copyBtn && copyTooltip) {
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.textContent.trim();
    window.clearTimeout(copyStatusTimeout);

    try {
      await navigator.clipboard.writeText(email);
    } catch (clipboardError) {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = email;
      temporaryInput.setAttribute("readonly", "");
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";
      let fallbackCopied = false;

      try {
        document.body.append(temporaryInput);
        temporaryInput.select();
        fallbackCopied = document.execCommand("copy");
      } catch (fallbackError) {
        console.error("Email clipboard fallback failed.", fallbackError);
      } finally {
        temporaryInput.remove();
      }

      if (!fallbackCopied) {
        console.error("Could not copy the email address to the clipboard.", clipboardError);
        copyTooltip.textContent = "Copy failed. Please copy the address manually.";
        return;
      }
    }

    copyTooltip.textContent = "Copied!";
    copyStatusTimeout = window.setTimeout(() => {
      copyTooltip.textContent = "";
    }, 2000);
  });
}

const slideshow = document.querySelector(".graphic-slideshow");
if (slideshow) {
  const track = slideshow.querySelector(".graphic-slideshow-track");
  const slides = [...slideshow.querySelectorAll(".graphic-slide")];
  const dots = [...slideshow.querySelectorAll(".slideshow-dots button")];
  const previousButton = slideshow.querySelector(".slideshow-control--previous");
  const nextButton = slideshow.querySelector(".slideshow-control--next");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentSlide = slides.length - 1;
  let slideshowTimer;

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, dotIndex) => {
      dot.setAttribute("aria-pressed", String(dotIndex === currentSlide));
    });
  }

  showSlide(currentSlide);

  function startSlideshow() {
    if (!reducedMotion.matches) {
      slideshowTimer = window.setInterval(() => showSlide(currentSlide + 1), 5000);
    }
  }

  function restartSlideshow() {
    window.clearInterval(slideshowTimer);
    startSlideshow();
  }

  previousButton.addEventListener("click", () => {
    showSlide(currentSlide - 1);
    restartSlideshow();
  });

  nextButton.addEventListener("click", () => {
    showSlide(currentSlide + 1);
    restartSlideshow();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
      restartSlideshow();
    });
  });

  startSlideshow();
}

const gallery = document.querySelector(".graphic-gallery");
const galleryGrid = gallery?.querySelector(".graphic-gallery-grid");
const viewerToggle = document.querySelector(".viewer-toggle");
const galleryImages = [...(gallery?.querySelectorAll(".gallery-image-button img") ?? [])];
const galleryOpenStorageKey = "portfolio-graphic-gallery-open";
let galleryObserver;

function layoutGraphicGallery() {
  if (!galleryGrid || gallery.hidden) return;

  const styles = window.getComputedStyle(galleryGrid);
  const rowHeight = Number.parseFloat(styles.gridAutoRows);
  const rowGap = Number.parseFloat(styles.rowGap);

  galleryImages.forEach((image) => {
    if (image.naturalWidth === 0) return;

    const item = image.closest(".gallery-image-button");
    const imageHeight = item.clientWidth * image.naturalHeight / image.naturalWidth;
    const rowSpan = Math.ceil((imageHeight + rowGap) / (rowHeight + rowGap));
    item.style.gridRowEnd = `span ${rowSpan}`;
  });
}

function openGraphicGallery() {
  sessionStorage.setItem(galleryOpenStorageKey, "true");
  gallery.hidden = false;
  viewerToggle.setAttribute("aria-expanded", "true");
  viewerToggle.querySelector("span").textContent = "Close gallery";
  gallery.classList.add("is-open");
  gallery.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });

  galleryObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = galleryImages.indexOf(entry.target.querySelector("img"));
          entry.target.style.setProperty("--reveal-delay", `${(index % 3) * 80}ms`);
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 })
    : null;

  gallery.querySelectorAll(".gallery-image-button").forEach((item) => {
    if (galleryObserver) {
      galleryObserver.observe(item);
    } else {
      item.classList.add("is-visible");
    }
  });

  galleryImages.forEach((image) => image.addEventListener("load", layoutGraphicGallery, { once: true }));
  layoutGraphicGallery();
}

function closeGraphicGallery() {
  sessionStorage.removeItem(galleryOpenStorageKey);
  gallery.hidden = true;
  viewerToggle.setAttribute("aria-expanded", "false");
  viewerToggle.querySelector("span").textContent = "Take a look";
  gallery.classList.remove("is-open");
  galleryObserver?.disconnect();
  galleryObserver = null;
  gallery.querySelectorAll(".gallery-image-button").forEach((item) => {
    item.classList.remove("is-visible");
    item.style.removeProperty("--reveal-delay");
    item.style.removeProperty("grid-row-end");
  });
}

if (gallery && viewerToggle) {
  viewerToggle.addEventListener("click", () => {
    if (gallery.hidden) {
      openGraphicGallery();
    } else {
      closeGraphicGallery();
    }
  });

  gallery.querySelector(".graphic-gallery-close")?.addEventListener("click", () => {
    closeGraphicGallery();
    viewerToggle.focus();
  });

  window.addEventListener("resize", layoutGraphicGallery);

  if (sessionStorage.getItem(galleryOpenStorageKey) === "true") {
    openGraphicGallery();
  }
}

const lightbox = document.querySelector(".image-lightbox");
if (lightbox) {
  const lightboxImage = lightbox.querySelector("img");
  const closeLightboxButton = lightbox.querySelector(".lightbox-close");

  galleryImages.forEach((image) => {
    image.closest(".gallery-image-button").addEventListener("click", () => {
      lightboxImage.src = image.src;
      lightboxImage.alt = image.alt;
      lightbox.showModal();
    });
  });

  closeLightboxButton.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      lightbox.close();
    }
  });
}
