(() => {
  const INSTAGRAM_URL = "https://www.instagram.com/lamp_labs/";

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  document.querySelectorAll("[data-instagram]").forEach((el) => {
    el.setAttribute("href", INSTAGRAM_URL);
  });

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav-menu");

  const setNavOpen = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    setNavOpen(open);
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });

  // #topo is the sticky header, so jumping to it never scrolls the page
  document.querySelectorAll('a[href="#topo"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      setNavOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      history.replaceState(null, "", location.pathname + location.search);
    });
  });

  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Opacity-only fade, so it also runs with reduced motion; it stops on its own
  // because auto-changing content can't run indefinitely without a pause control.
  const heroVisual = document.querySelector(".hero-visual");
  if (heroVisual) {
    const groups = [...heroVisual.querySelectorAll(".mock-screen, .mock-name, .mock-dots")];
    const total = groups[0]?.children.length ?? 0;
    let current = 0;
    let swaps = 0;
    let timer;

    const show = (index) => {
      current = (index + total) % total;
      groups.forEach((group) => {
        [...group.children].forEach((el, i) => {
          el.classList.toggle("is-current", i === current);
          el.setAttribute("aria-hidden", String(i !== current));
        });
      });
    };

    const step = (delta) => {
      clearInterval(timer);
      show(current + delta);
    };

    heroVisual.querySelectorAll("[data-step]").forEach((button) => {
      button.addEventListener("click", () => step(Number(button.dataset.step)));
    });

    let startX = null;
    heroVisual.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse") startX = event.clientX;
    });
    heroVisual.addEventListener("pointerup", (event) => {
      if (startX === null) return;
      const dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    });
    heroVisual.addEventListener("pointercancel", () => {
      startX = null;
    });

    if (total > 1) {
      timer = setInterval(() => {
        if (document.hidden) return;
        show((current + 1) % total);
        swaps += 1;
        if (swaps >= total * 3) clearInterval(timer);
      }, 4500);
    }
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }
})();
