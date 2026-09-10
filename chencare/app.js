const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");

if (nav && navToggle && navMenu) {
  const closeNav = () => {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      closeNav();
    }
  });

  const compactNav = window.matchMedia("(max-width: 1100px)");
  compactNav.addEventListener("change", (event) => {
    if (event.matches) closeNav();
  });
}

const tabs = document.querySelector("[data-tabs]");

if (tabs) {
  const tabButtons = tabs.querySelectorAll("[data-tab]");
  const tabPanels = tabs.querySelectorAll("[data-panel]");

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.getAttribute("data-tab");

      tabButtons.forEach((item) => {
        item.setAttribute("aria-selected", String(item === button));
      });

      tabPanels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.getAttribute("data-panel") === target);
      });
    });
  });
}
const faqItems = [...document.querySelectorAll("#faq details")];
const faqAnimations = new WeakMap();
const faqReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const setFaqOpen = (item, shouldOpen) => {
  const answer = item.querySelector(".faq-answer");
  if (!answer) return;

  faqAnimations.get(item)?.cancel();

  if (faqReduceMotion) {
    item.open = shouldOpen;
    item.dataset.faqState = shouldOpen ? "open" : "closed";
    return;
  }

  const wasOpen = item.open;
  if (shouldOpen && !wasOpen) item.open = true;
  item.dataset.faqState = shouldOpen ? "open" : "closed";

  const startHeight = shouldOpen && !wasOpen ? 0 : answer.getBoundingClientRect().height;
  const endHeight = shouldOpen ? answer.scrollHeight : 0;
  const animation = answer.animate(
    [
      { height: `${startHeight}px`, opacity: shouldOpen ? 0 : 1 },
      { height: `${endHeight}px`, opacity: shouldOpen ? 1 : 0 },
    ],
    {
      duration: 200,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
      fill: "forwards",
    }
  );

  faqAnimations.set(item, animation);
  item.classList.add("is-faq-animating");

  animation.addEventListener("finish", () => {
    if (!shouldOpen) item.open = false;
    animation.cancel();
    answer.style.removeProperty("height");
    answer.style.removeProperty("opacity");
    item.classList.remove("is-faq-animating");
    faqAnimations.delete(item);
  }, { once: true });
};

faqItems.forEach((item) => {
  item.dataset.faqState = item.open ? "open" : "closed";
  item.querySelector("summary")?.addEventListener("click", (event) => {
    event.preventDefault();
    const shouldOpen = item.dataset.faqState !== "open";

    if (shouldOpen) {
      faqItems.forEach((otherItem) => {
        if (otherItem !== item && otherItem.dataset.faqState === "open") {
          setFaqOpen(otherItem, false);
        }
      });
    }

    setFaqOpen(item, shouldOpen);
  });
});
const footerYear = document.getElementById("footer-year");
if (footerYear) {
  footerYear.textContent = `© ${new Date().getFullYear()} 宸護. All rights reserved.`;
}
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion) {
  const motionGroups = [
    [".pain-vitality-layout", ":scope > .pain-risk-panel, :scope > .pain-vitality-resolve"],
    [".pain-vitality-checklist", ":scope > li"],
    [".vflow", ".vflow-step"],
    [".pillars--vitality", ":scope > article"],
    [".features-grid--vitality", ":scope > article"],
    [".stakeholder-grid", ":scope > article"],
    [".tool-landscape", ":scope > .tool-landscape-legacy, :scope > .tool-note--chencare"],
    [".tool-landscape-legacy", ":scope > article"],
    [".security-checklist", ":scope > li"],
    [".onboarding-journey", ":scope > .onboarding-intro, :scope > .onboarding-route"],
    [".onboarding-route", ":scope > li"],
    [".faq-list", ":scope > .faq-group"],
  ];

  motionGroups.forEach(([groupSelector, itemSelector]) => {
    document.querySelectorAll(groupSelector).forEach((group) => {
      group.setAttribute("data-motion-group", "");
      group.querySelectorAll(itemSelector).forEach((item, index) => {
        item.setAttribute("data-motion-item", "");
        item.style.setProperty("--motion-index", String(index));
      });
    });
  });

  const revealTargets = document.querySelectorAll(
    ".section-heading, .care-proof-scroll, .cta-vitality-panel"
  );
  revealTargets.forEach((target) => target.setAttribute("data-motion-reveal", ""));

  document.documentElement.classList.add("motion-system-ready");
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => document.documentElement.classList.add("hero-ready"));
  });

  const motionTargets = document.querySelectorAll("[data-motion-reveal], [data-motion-group]");
  if ("IntersectionObserver" in window) {
    const motionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        motionObserver.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    motionTargets.forEach((target) => motionObserver.observe(target));
  } else {
    motionTargets.forEach((target) => target.classList.add("is-visible"));
  }
  const processSteps = [...document.querySelectorAll(".process-vitality .vflow-step")];
  const processFlow = document.querySelector(".process-vitality .vflow");
  let processFrame = 0;

  const updateProcessFocus = () => {
    processFrame = 0;
    if (!processFlow || processSteps.length === 0) return;

    const flowRect = processFlow.getBoundingClientRect();
    if (flowRect.bottom < 0 || flowRect.top > window.innerHeight) {
      processSteps.forEach((step) => step.classList.remove("is-current", "is-past"));
      return;
    }

    const focusLine = window.innerHeight * 0.48;
    let activeIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    processSteps.forEach((step, index) => {
      const rect = step.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - focusLine);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        activeIndex = index;
      }
    });

    processSteps.forEach((step, index) => {
      step.classList.toggle("is-current", index === activeIndex);
      step.classList.toggle("is-past", index < activeIndex);
    });
  };

  const scheduleProcessFocus = () => {
    if (processFrame) return;
    processFrame = window.requestAnimationFrame(updateProcessFocus);
  };

  window.addEventListener("scroll", scheduleProcessFocus, { passive: true });
  window.addEventListener("resize", scheduleProcessFocus);
  updateProcessFocus();
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    const hero = document.querySelector(".hero--vitality");
    const heroPhoto = hero?.querySelector(".hero-vitality-photo-frame img");
    let heroFrame = 0;

    if (hero && heroPhoto) {
      hero.addEventListener("pointermove", (event) => {
        if (heroFrame) return;
        heroFrame = window.requestAnimationFrame(() => {
          heroFrame = 0;
          const rect = hero.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          hero.classList.add("is-pointer-active");
          heroPhoto.style.transform = `scale(1.025) translate3d(${x * -18}px, ${y * -12}px, 0)`;
        });
      });

      hero.addEventListener("pointerleave", () => {
        if (heroFrame) window.cancelAnimationFrame(heroFrame);
        heroFrame = 0;
        heroPhoto.style.removeProperty("transform");
        hero.classList.remove("is-pointer-active");
      });
    }

    const interactiveCards = document.querySelectorAll(
      ".feature-card--vitality, .stakeholder-card, .onboarding-route > li"
    );

    interactiveCards.forEach((card) => {
      let cardFrame = 0;
      card.classList.add("motion-interactive-card");

      card.addEventListener("pointermove", (event) => {
        if (cardFrame) return;
        cardFrame = window.requestAnimationFrame(() => {
          cardFrame = 0;
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          card.classList.add("is-tilting");
          card.style.transform = `perspective(900px) rotateX(${y * -4}deg) rotateY(${x * 5}deg) translateY(-5px)`;
        });
      });

      card.addEventListener("pointerleave", () => {
        if (cardFrame) window.cancelAnimationFrame(cardFrame);
        cardFrame = 0;
        card.style.removeProperty("transform");
        window.setTimeout(() => card.classList.remove("is-tilting"), 100);
      });
    });
  }
}
const careProof = document.querySelector("[data-care-proof]");
if (careProof) {
  const proofNodes = [...careProof.querySelectorAll("span")];
  let proofTimers = [];
  let proofRun = 0;

  const clearProofTimers = () => {
    proofTimers.forEach((timer) => window.clearTimeout(timer));
    proofTimers = [];
  };

  const stopCareProof = () => {
    proofRun += 1;
    clearProofTimers();
  };

  const scheduleProof = (callback, delay) => {
    proofTimers.push(window.setTimeout(callback, delay));
  };

  const startCareProof = () => {
    stopCareProof();

    if (reduceMotion) {
      careProof.style.setProperty("--care-proof-progress", "1");
      proofNodes.forEach((node) => node.classList.add("is-filled"));
      return;
    }

    const currentRun = ++proofRun;
    careProof.classList.add("is-resetting");
    careProof.style.setProperty("--care-proof-progress", "0");
    proofNodes.forEach((node) => node.classList.remove("is-filled"));

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (currentRun !== proofRun) return;
        careProof.classList.remove("is-resetting");
        proofNodes[0]?.classList.add("is-filled");

        let index = 1;
        const advance = () => {
          if (currentRun !== proofRun || index >= proofNodes.length) return;
          careProof.style.setProperty("--care-proof-progress", String(index / (proofNodes.length - 1)));
          scheduleProof(() => {
            if (currentRun !== proofRun) return;
            proofNodes[index].classList.add("is-filled");
            index += 1;
            if (index < proofNodes.length) scheduleProof(advance, 180);
          }, 720);
        };

        scheduleProof(advance, 520);
      });
    });
  };

  if ("IntersectionObserver" in window && !reduceMotion) {
    const careProofObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) startCareProof();
      else stopCareProof();
    }, { threshold: 0.28 });
    careProofObserver.observe(careProof);
  } else {
    startCareProof();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCareProof();
  });
}
const CONTACT_GMAIL_WEB_APP_URL =
  "https://script.google.com/macros/s/AKfycbyWVvcsukxD0FDGqWP-DTjpXX7TYlci0Ey7HI1EfQB7tQLN3QoWBU22Ttt1FXOgB58/exec";
const CONTACT_MAILTO = "chenchengtech.co@gmail.com";

async function postLeadToGmailAppsScript(params) {
  const body = new URLSearchParams(params);

  try {
    const res = await fetch(CONTACT_GMAIL_WEB_APP_URL, { method: "POST", body });
    if (res.ok) {
      try {
        const json = JSON.parse(await res.text());
        if (json && json.ok) return true;
      } catch (_) {
      }
    }
  } catch (_) {
  }

  try {
    await fetch(CONTACT_GMAIL_WEB_APP_URL, { method: "POST", body, mode: "no-cors" });
    return true;
  } catch (_) {
    return false;
  }
}

const leadForm = document.querySelector("[data-lead-form]");
const leadStatus = document.querySelector("[data-lead-status]");

if (leadForm && leadStatus) {
  const submitButton = leadForm.querySelector('button[type="submit"]');
  const submitDefaultLabel = submitButton ? submitButton.textContent : "";

  leadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(leadForm);

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "送出中…";
    }

    const ok = await postLeadToGmailAppsScript({
      name: (formData.get("name") || "").toString().trim(),
      company: (formData.get("company") || "").toString().trim(),
      email: (formData.get("email") || "").toString().trim(),
      phone: (formData.get("phone") || "").toString().trim(),
      industry: (formData.get("industry") || "").toString().trim(),
      headcount: (formData.get("headcount") || "").toString().trim(),
      hasNurse: (formData.get("hasNurse") || "").toString().trim(),
      currentTool: (formData.get("currentTool") || "").toString().trim(),
      interestedFeature: (formData.get("interestedFeature") || "").toString().trim(),
      topic: "[宸護] 預約系統展示",
    });

    leadStatus.removeAttribute("hidden");
    leadStatus.textContent = ok
      ? "已收到您的資料，我們會盡快與您聯繫安排系統展示！"
      : `送出失敗，請直接寄信至 ${CONTACT_MAILTO} 與我們聯繫。`;

    if (ok) {
      leadForm.reset();
    }

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = submitDefaultLabel;
    }
  });
}
const floatingActions = document.querySelector(".floating-actions");
if (floatingActions) {
  let floatingHideTimer;

  const scheduleFloatingHide = () => {
    window.clearTimeout(floatingHideTimer);
    floatingHideTimer = window.setTimeout(() => {
      const isInteracting = floatingActions.matches(":hover") || floatingActions.contains(document.activeElement);
      if (!isInteracting) floatingActions.classList.add("is-hidden");
    }, 3000);
  };

  const showFloatingActions = () => {
    floatingActions.classList.remove("is-hidden");
    scheduleFloatingHide();
  };

  window.addEventListener("scroll", showFloatingActions, { passive: true });
  floatingActions.addEventListener("pointerenter", () => window.clearTimeout(floatingHideTimer));
  floatingActions.addEventListener("pointerleave", scheduleFloatingHide);
  floatingActions.addEventListener("focusin", () => window.clearTimeout(floatingHideTimer));
  floatingActions.addEventListener("focusout", scheduleFloatingHide);
  scheduleFloatingHide();
}

