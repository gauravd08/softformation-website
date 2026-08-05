/**
 * Softformation — custom interactions & animations
 */
(function () {
  "use strict";

  /**
   * Always start at the hero on a normal page load.
   * Browsers often restore the previous scroll (e.g. Services / "What We Offer")
   * or honor a leftover #services hash after refresh.
   */
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  function forceTopIfNoDeepLink() {
    const hash = window.location.hash;
    if (!hash || hash === "#" || hash === "#hero") {
      window.scrollTo(0, 0);
    }
  }

  forceTopIfNoDeepLink();
  document.addEventListener("DOMContentLoaded", forceTopIfNoDeepLink);
  window.addEventListener("load", () => {
    forceTopIfNoDeepLink();
    // Catch late layout shifts (images/AOS/isotope) that re-jump scroll
    setTimeout(forceTopIfNoDeepLink, 0);
    setTimeout(forceTopIfNoDeepLink, 150);
  });

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /**
   * Hero tech keyword rotator
   */
  function initTechRotator() {
    const el = document.getElementById("heroTechRotator");
    if (!el || prefersReducedMotion) return;

    const phrases = [
      "OpenAI & GPT",
      "LLM Integrations",
      "AI Agents",
      "LangChain & RAG",
      "MCP Integrations",
      "AI Chatbots",
      "Workflow Automation"
    ];

    let index = 0;

    setInterval(() => {
      el.classList.add("is-exiting");
      setTimeout(() => {
        index = (index + 1) % phrases.length;
        el.textContent = phrases[index];
        el.classList.remove("is-exiting");
        el.classList.add("is-entering");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => el.classList.remove("is-entering"));
        });
      }, 280);
    }, 2600);
  }

  /**
   * Reveal AI cards with staggered intersection observer
   */
  function initAiCardReveal() {
    const cards = document.querySelectorAll(".ai-card, .ai-cta-panel");
    if (!cards.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
    );

    cards.forEach((card, i) => {
      card.style.setProperty("--reveal-delay", `${(i % 4) * 80}ms`);
      observer.observe(card);
    });
  }

  /**
   * Subtle pointer tilt on AI cards
   */
  function initAiCardTilt() {
    if (prefersReducedMotion) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll(".ai-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-8px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /**
   * Soft pulse on hero brand mark
   */
  function initHeroPresence() {
    const brand = document.querySelector(".hero-brand");
    if (!brand || prefersReducedMotion) return;
    brand.classList.add("hero-brand-animate");
  }

  function initFooterYear() {
    const yearEl = document.getElementById("footerYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /**
   * Cookie consent banner
   * Stores choice in localStorage so analytics can be gated later.
   */
  const COOKIE_CONSENT_KEY = "sf_cookie_consent";

  function getCookieConsent() {
    try {
      const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveCookieConsent(choice) {
    const payload = { choice: choice, ts: Date.now() };
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(payload));
    } catch (e) {
      /* ignore storage failures */
    }
    document.documentElement.setAttribute("data-cookie-consent", choice);
    window.dispatchEvent(new CustomEvent("sf-cookie-consent", { detail: payload }));
  }

  function privacyHref() {
    const path = window.location.pathname || "";
    if (path.endsWith("/privacy.html") || path.endsWith("privacy.html")) {
      return "#cookies";
    }
    return "privacy.html#cookies";
  }

  function initCookieConsent() {
    const existing = getCookieConsent();
    if (existing && (existing.choice === "all" || existing.choice === "essential")) {
      document.documentElement.setAttribute("data-cookie-consent", existing.choice);
      return;
    }

    const banner = document.createElement("div");
    banner.id = "cookieConsent";
    banner.className = "cookie-consent";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-live", "polite");
    banner.setAttribute("aria-label", "Cookie consent");
    banner.innerHTML = `
      <div class="cookie-consent-inner">
        <div class="cookie-consent-copy">
          <span class="cookie-consent-icon" aria-hidden="true"><i class="bi bi-shield-check"></i></span>
          <div>
            <p class="cookie-consent-title">We use cookies</p>
            <p class="cookie-consent-text">
              Essential cookies keep the site working. Optional cookies help us understand traffic and improve Softformation.com.
              See our <a href="${privacyHref()}">Privacy Policy</a>.
            </p>
          </div>
        </div>
        <div class="cookie-consent-actions">
          <button type="button" class="cookie-btn cookie-btn-ghost" data-consent="essential">Essential only</button>
          <button type="button" class="cookie-btn cookie-btn-primary" data-consent="all">Accept all</button>
        </div>
      </div>
    `;

    function syncBannerHeight() {
      document.documentElement.style.setProperty(
        "--cookie-banner-height",
        `${banner.offsetHeight}px`
      );
    }

    document.body.appendChild(banner);
    document.body.classList.add("cookie-banner-open");
    requestAnimationFrame(() => {
      banner.classList.add("is-visible");
      syncBannerHeight();
    });
    window.addEventListener("resize", syncBannerHeight);

    banner.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-consent]");
      if (!btn) return;
      const choice = btn.getAttribute("data-consent");
      saveCookieConsent(choice);
      banner.classList.remove("is-visible");
      banner.classList.add("is-hiding");
      document.body.classList.remove("cookie-banner-open");
      document.documentElement.style.removeProperty("--cookie-banner-height");
      window.removeEventListener("resize", syncBannerHeight);
      setTimeout(() => banner.remove(), 320);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTechRotator();
    initAiCardReveal();
    initAiCardTilt();
    initHeroPresence();
    initFooterYear();
    initCookieConsent();
  });
})();
