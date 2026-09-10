const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");

if (nav && navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "關閉導覽" : "開啟導覽");
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      navMenu.querySelectorAll('a[href^="#"]:not(.nav-action)').forEach((link) => {
        const isCurrent = link === event.target;
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "開啟導覽");
    }
  });

  const sectionLinks = [...navMenu.querySelectorAll('a[href^="#"]:not(.nav-action)')];
  const observedSections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const initialHashLink = sectionLinks.find((link) => link.getAttribute("href") === window.location.hash);
  if (initialHashLink) initialHashLink.setAttribute("aria-current", "true");

  if ("IntersectionObserver" in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;

        sectionLinks.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${visible.target.id}`;
          if (isCurrent) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-20% 0px -58%", threshold: [0, 0.2, 0.5] }
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
  }
}

const tabs = document.querySelector("[data-tabs]");
const revealItems = document.querySelectorAll("[data-reveal], [data-reveal-group]");
if (revealItems.length) {
  document.documentElement.classList.add("motion-ready");

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0.03 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
}
const animatedHero = document.querySelector(".hero-penalty")?.closest(".hero");
if (animatedHero) {
  if ("IntersectionObserver" in window) {
    const heroMotionObserver = new IntersectionObserver(
      ([entry]) => animatedHero.classList.toggle("is-motion-active", entry.isIntersecting),
      { threshold: 0.08 }
    );
    heroMotionObserver.observe(animatedHero);
  } else {
    animatedHero.classList.add("is-motion-active");
  }
}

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
const footerYear = document.getElementById("footer-year");
if (footerYear) {
  footerYear.textContent = `© ${new Date().getFullYear()} 宸鑑. All rights reserved.`;
}

const contactForm = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");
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
const topicPrefillLinks = document.querySelectorAll("[data-topic-select]");
if (contactForm && topicPrefillLinks.length) {
  const topicSelect = contactForm.querySelector('select[name="topic"]');
  topicPrefillLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (topicSelect) {
        topicSelect.value = link.getAttribute("data-topic-select");
      }
    });
  });
}
const CONTACT_GMAIL_WEB_APP_URL =
  "https://script.google.com/macros/s/AKfycbyWVvcsukxD0FDGqWP-DTjpXX7TYlci0Ey7HI1EfQB7tQLN3QoWBU22Ttt1FXOgB58/exec";
const CONTACT_MAILTO = "chenchengtech.co@gmail.com";

function buildContactMessage(data) {
  return [
    `職稱/部門：${data.role || "（未填）"}`,
    `聯絡電話：${data.phone || "（未填）"}`,
    `公司人數：${data.size || "（未填）"}`,
    "",
    "備註：",
    data.message || "（無）",
  ].join("\n");
}

async function postContactToGmailAppsScript(data) {
  const params = new URLSearchParams({
    name: data.name,
    company: data.company,
    email: data.email,
    topic: `[宸鑑諮詢] ${data.topic || ""}`,
    message: buildContactMessage(data),
  });

  try {
    const res = await fetch(CONTACT_GMAIL_WEB_APP_URL, { method: "POST", body: params });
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
    await fetch(CONTACT_GMAIL_WEB_APP_URL, { method: "POST", body: params, mode: "no-cors" });
    return true;
  } catch (_) {
    return false;
  }
}

if (contactForm && formStatus) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const submitDefaultLabel = submitButton ? submitButton.textContent : "";

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const data = {
      company: (formData.get("company") || "").toString().trim(),
      name: (formData.get("name") || "").toString().trim(),
      role: (formData.get("role") || "").toString().trim(),
      email: (formData.get("email") || "").toString().trim(),
      phone: (formData.get("phone") || "").toString().trim(),
      size: (formData.get("size") || "").toString().trim(),
      topic: (formData.get("topic") || "").toString().trim(),
      message: (formData.get("message") || "").toString().trim(),
    };

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "送出中…";
    }

    const ok = await postContactToGmailAppsScript(data);

    formStatus.removeAttribute("hidden");
    formStatus.textContent = ok
      ? "感謝您的聯繫。宸誠資訊將於 2 個工作天內與您確認需求，協助初步檢視企業職場事件治理流程。"
      : `送出失敗，請直接寄信至 ${CONTACT_MAILTO} 或改用電話聯繫。`;

    if (ok) {
      contactForm.reset();
    }

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = submitDefaultLabel;
    }
  });
}
const faqDetails = document.querySelectorAll(".faq details");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

faqDetails.forEach((detail) => {
  const summary = detail.querySelector("summary");
  let detailAnimation;

  if (!summary) return;

  summary.addEventListener("click", (event) => {
    event.preventDefault();
    const willOpen = !detail.open;

    if (reduceMotion.matches) {
      detail.open = willOpen;
      return;
    }

    if (detailAnimation) detailAnimation.cancel();

    const collapsedHeight = summary.offsetHeight;
    let expandedHeight;

    if (willOpen) {
      detail.open = true;
      expandedHeight = detail.offsetHeight;
      detailAnimation = detail.animate(
        [
          { height: `${collapsedHeight}px` },
          { height: `${expandedHeight}px` },
        ],
        { duration: 320, easing: "cubic-bezier(.22,.72,.22,1)", fill: "both" }
      );
    } else {
      expandedHeight = detail.offsetHeight;
      detailAnimation = detail.animate(
        [
          { height: `${expandedHeight}px` },
          { height: `${collapsedHeight}px` },
        ],
        { duration: 260, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" }
      );
    }

    const finishedAnimation = detailAnimation;
    finishedAnimation.addEventListener("finish", () => {
      detail.open = willOpen;
      finishedAnimation.cancel();
      if (detailAnimation === finishedAnimation) detailAnimation = null;
    }, { once: true });
  });
});
const animatedProof = document.querySelector(".process .product-proof");
if (animatedProof) {
  const proofNodes = [...animatedProof.querySelectorAll("span")];
  const desktopProof = window.matchMedia("(min-width: 781px)");
  let proofRun = 0;
  let proofTimers = [];

  const clearProofTimers = () => {
    proofTimers.forEach((timer) => window.clearTimeout(timer));
    proofTimers = [];
  };

  const setProofTimer = (callback, delay) => {
    const timer = window.setTimeout(callback, delay);
    proofTimers.push(timer);
  };

  const stopProofAnimation = () => {
    proofRun += 1;
    clearProofTimers();
  };

  const startProofAnimation = () => {
    stopProofAnimation();

    if (!desktopProof.matches || !proofNodes.length) return;

    if (reduceMotion.matches) {
      animatedProof.style.setProperty("--timeline-progress", "1");
      proofNodes.forEach((node) => node.classList.add("is-filled"));
      return;
    }

    const currentRun = ++proofRun;
    animatedProof.classList.add("is-resetting");
    animatedProof.style.setProperty("--timeline-progress", "0");
    proofNodes.forEach((node) => node.classList.remove("is-filled"));

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (currentRun !== proofRun) return;
        animatedProof.classList.remove("is-resetting");
        proofNodes[0].classList.add("is-filled");

        let index = 1;
        const advance = () => {
          if (currentRun !== proofRun || index >= proofNodes.length) return;
          animatedProof.style.setProperty("--timeline-progress", String(index / (proofNodes.length - 1)));

          setProofTimer(() => {
            if (currentRun !== proofRun) return;
            proofNodes[index].classList.add("is-filled");
            index += 1;

            if (index < proofNodes.length) setProofTimer(advance, 180);
            else setProofTimer(startProofAnimation, 1300);
          }, 720);
        };

        setProofTimer(advance, 500);
      });
    });
  };

  desktopProof.addEventListener("change", startProofAnimation);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopProofAnimation();
    else startProofAnimation();
  });
  startProofAnimation();
}
