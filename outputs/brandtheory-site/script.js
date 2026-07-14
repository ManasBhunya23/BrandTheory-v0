const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const body = document.body;
const slides = Array.from(document.querySelectorAll(".reel-slide"));
const counter = document.querySelector("[data-reel-count]");
const progressBar = document.querySelector("[data-reel-progress]");
let activeSlide = 0;
let progressAnimation;

document.querySelector(".current-year").textContent = new Date().getFullYear();

function runLoader() {
  const loader = document.querySelector(".loader");
  if (!loader || prefersReducedMotion) {
    body.classList.remove("is-loading");
    return;
  }

  body.classList.add("is-loading");
  const letters = Array.from(document.querySelectorAll("[data-load-letter]"));
  letters.forEach((letter, index) => {
    letter.animate(
      [
        { transform: "translateY(120%) scaleY(0.8)", opacity: 0 },
        { transform: "translateY(-8%) scaleY(1.08)", opacity: 1 },
        { transform: "translateY(0) scaleY(1)", opacity: 1 },
      ],
      {
        duration: 780,
        delay: 120 + index * 55,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );
  });

  document.querySelector(".loader__word")?.animate(
    [
      { filter: "blur(8px)", transform: "scale(1.04)" },
      { filter: "blur(0)", transform: "scale(1)" },
    ],
    {
      duration: 900,
      delay: 140,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    },
  );

  document.querySelector(".loader__word")?.animate(
    [{ "--line-scale": 0 }, { "--line-scale": 1 }],
    { duration: 650, delay: 980, easing: "cubic-bezier(0.76, 0, 0.24, 1)", fill: "forwards" },
  );

  const panels = document.querySelectorAll(".loader__panel");
  const panelDelay = 1050;
  panels.forEach((panel) => {
    panel.animate(
      [{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }],
      {
        duration: 850,
        delay: panelDelay,
        easing: "cubic-bezier(0.76, 0, 0.24, 1)",
        fill: "forwards",
      },
    );
  });

  loader.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 450,
    delay: panelDelay + 720,
    easing: "ease",
    fill: "forwards",
  }).onfinish = () => {
    loader.remove();
    body.classList.remove("is-loading");
  };
}

function showSlide(nextIndex) {
  if (!slides.length) return;
  activeSlide = (nextIndex + slides.length) % slides.length;
  slides.forEach((slide, index) => {
    slide.classList.toggle("is-active", index === activeSlide);
  });
  if (counter) {
    counter.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  }
  runReelProgress();
}

function runReelProgress() {
  if (!progressBar || prefersReducedMotion) return;
  progressAnimation?.cancel();
  progressAnimation = progressBar.animate(
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    { duration: 5200, easing: "linear", fill: "forwards" },
  );
}

function initReel() {
  document.querySelector("[data-reel-prev]")?.addEventListener("click", () => showSlide(activeSlide - 1));
  document.querySelector("[data-reel-next]")?.addEventListener("click", () => showSlide(activeSlide + 1));
  showSlide(0);
}

function initFilters() {
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const cards = Array.from(document.querySelectorAll(".work-card"));

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      cards.forEach((card) => {
        const categories = card.dataset.categories || "";
        const isVisible = filter === "all" || categories.includes(filter);
        card.hidden = !isVisible;
      });
    });
  });
}

function updateRoute() {
  const hash = window.location.hash.replace("#", "");
  const projectPages = Array.from(document.querySelectorAll("[data-project-page]"));
  const matchingProject = projectPages.find((page) => page.id === hash);

  body.classList.toggle("project-mode", Boolean(matchingProject));
  projectPages.forEach((page) => {
    page.classList.toggle("is-visible", page === matchingProject);
  });

  if (matchingProject) {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }
}

function initReveal() {
  const targets = document.querySelectorAll(".section-pad, .work-card, .service-grid article, .system-card, .project-page > *");
  targets.forEach((target) => target.setAttribute("data-reveal", ""));

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  targets.forEach((target) => observer.observe(target));
}

function initPointerLighting() {
  const shells = document.querySelectorAll(".hero__media, .split-media, .work-card__media, .about__media, .visual-stack figure, .system-card__visual");
  shells.forEach((shell) => {
    shell.classList.add("is-pointer-lit");
    shell.addEventListener("pointermove", (event) => {
      const rect = shell.getBoundingClientRect();
      shell.style.setProperty("--mx", `${((event.clientX - rect.left) / rect.width) * 100}%`);
      shell.style.setProperty("--my", `${((event.clientY - rect.top) / rect.height) * 100}%`);
    });
  });
}

function initCardMotion() {
  if (prefersReducedMotion) return;
  const cards = document.querySelectorAll(".work-card:not(.work-card--disabled), .service-grid article, .system-card");
  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.animate(
        [
          {
            transform: `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateY(-3px)`,
          },
        ],
        { duration: 180, fill: "forwards", easing: "ease-out" },
      );
    });
    card.addEventListener("pointerleave", () => {
      card.animate([{ transform: "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)" }], {
        duration: 420,
        fill: "forwards",
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
    });
  });
}

function initKeyboardReel() {
  document.addEventListener("keydown", (event) => {
    const reelInView = document.querySelector(".project-reel")?.getBoundingClientRect();
    if (!reelInView || reelInView.bottom < 0 || reelInView.top > window.innerHeight) return;
    if (event.key === "ArrowRight") showSlide(activeSlide + 1);
    if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
  });
}

runLoader();
initReel();
initFilters();
initReveal();
initPointerLighting();
initCardMotion();
initKeyboardReel();
updateRoute();
window.addEventListener("hashchange", updateRoute);
