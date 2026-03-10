/* ========================================
   ALEX MORGAN — PORTFOLIO JAVASCRIPT
   All features work without conflicting:
   - Custom cursor + smooth follower
   - Hero: staggered text, orb parallax (on wrapper, not orb itself)
   - 3D tilt via CSS custom properties (never touches style.transform)
   - Flowing line intersection activation
   ======================================== */

"use strict";

/* ─────────────────────────────────────────
   CUSTOM CURSOR — gold dot + smooth ring follower
   ───────────────────────────────────────── */
(function initCursor() {
  const cursor   = document.getElementById("cursor");
  const follower = document.getElementById("cursorFollower");
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  /* Move sharp gold dot instantly with the mouse */
  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + "px";
    cursor.style.top  = mouseY + "px";
  });

  /* Smooth lagging ring via rAF lerp — runs always */
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    follower.style.left = followerX + "px";
    follower.style.top  = followerY + "px";
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  /* Expand ring on interactive elements */
  const sel = "a, button, .project-card, .skill-category, .tag, .social-link, .btn, .nav-link";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(sel)) follower.classList.add("cursor-hover");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(sel)) follower.classList.remove("cursor-hover");
  });
})();


/* ─────────────────────────────────────────
   NAVBAR — scroll shrink + active link
   ───────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const navLinks  = document.getElementById("navLinks");
  const links     = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 60);
    updateActiveLink();
  }, { passive: true });

  hamburger.addEventListener("click", () => {
    const open = hamburger.classList.toggle("open");
    navLinks.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("open");
      navLinks.classList.remove("open");
      document.body.style.overflow = "";
    });
  });

  function updateActiveLink() {
    const sections = document.querySelectorAll("section[id]");
    let current = "";
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === "#" + current);
    });
  }
})();


/* ─────────────────────────────────────────
   SCROLL REVEAL — fade-up on intersection
   ───────────────────────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll(
    ".skill-category, .project-card, .about-grid, .contact-grid, .tech-tags, .about-facts"
  );
  els.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add("visible"), i * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
  );
  els.forEach((el) => observer.observe(el));
})();


/* ─────────────────────────────────────────
   CONTACT FORM — validation + fake send
   ───────────────────────────────────────── */
(function initForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById("name"),    err: document.getElementById("nameError")    },
    email:   { el: document.getElementById("email"),   err: document.getElementById("emailError")   },
    message: { el: document.getElementById("message"), err: document.getElementById("messageError") },
  };
  const success = document.getElementById("formSuccess");
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showError(el, msg) { el.textContent = msg; el.classList.add("show"); }
  function clearError(el)      { el.textContent = "";  el.classList.remove("show"); }

  function validate() {
    let valid = true;
    if (!fields.name.el.value.trim())
      { showError(fields.name.err, "Please enter your name."); valid = false; }
    else clearError(fields.name.err);

    if (!emailRe.test(fields.email.el.value.trim()))
      { showError(fields.email.err, "Please enter a valid email address."); valid = false; }
    else clearError(fields.email.err);

    if (fields.message.el.value.trim().length < 10)
      { showError(fields.message.err, "Message must be at least 10 characters."); valid = false; }
    else clearError(fields.message.err);

    return valid;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const btn  = form.querySelector(".btn");
    const txt  = btn.querySelector(".btn-text");
    txt.textContent = "Sending…";
    btn.disabled    = true;

    const formData = new FormData(form);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body:   formData
      });
      const result = await response.json();

      if (result.success) {
        form.reset();
        success.classList.add("show");
        setTimeout(() => success.classList.remove("show"), 5000);
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch (err) {
      alert("Network error. Please check your connection and try again.");
    } finally {
      btn.disabled    = false;
      txt.textContent = "Send Message";
    }
  });

  Object.values(fields).forEach(({ el, err }) =>
    el.addEventListener("input", () => clearError(err))
  );
})();


/* ─────────────────────────────────────────
   SMOOTH SCROLL (older browser fallback)
   ───────────────────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
    });
  });
})();


/* ─────────────────────────────────────────
   HERO ORB PARALLAX
   CRITICAL: targets .orb-wrap-1 / .orb-wrap-2 (the
   position wrappers), NOT .orb itself.
   The .orb element keeps its CSS orbFloat animation
   completely untouched — no inline transform conflict.
   ───────────────────────────────────────── */
(function initOrbParallax() {
  const wrap1 = document.querySelector(".orb-wrap-1");
  const wrap2 = document.querySelector(".orb-wrap-2");
  if (!wrap1 || !wrap2) return;

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    wrap1.style.transform = `translateY(${y * 0.12}px)`;
    wrap2.style.transform = `translateY(${y * -0.08}px)`;
  }, { passive: true });
})();


/* ─────────────────────────────────────────
   TECH TAG STAGGER
   ───────────────────────────────────────── */
(function initTags() {
  document.querySelectorAll(".tag").forEach((tag, i) => {
    tag.style.transitionDelay = i * 30 + "ms";
  });
})();


/* ─────────────────────────────────────────
   3D TILT — Project cards, skill cards, hero panel
   CRITICAL: uses CSS custom properties --rx --ry --ty --ts
   and a data-tilting attribute. NEVER sets style.transform.
   CSS .tilt-card[data-tilting] reads the vars.
   CSS hover transitions work perfectly alongside tilt.
   ───────────────────────────────────────── */
(function initTilt() {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const cards   = document.querySelectorAll(".project-card, .skill-category, .hv-frame");
  const MAX_DEG = 5;

  cards.forEach((card) => {
    card.classList.add("tilt-card");

    card.addEventListener("mousemove", (e) => {
      const r  = card.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width  / 2)) / (r.width  / 2);
      const dy = (e.clientY - (r.top  + r.height / 2)) / (r.height / 2);

      card.setAttribute("data-tilting", "");
      card.style.setProperty("--rx", `${(-dy * MAX_DEG).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${ (dx * MAX_DEG).toFixed(2)}deg`);
      card.style.setProperty("--ty", "-7px");
      card.style.setProperty("--ts", "1.013");
    });

    card.addEventListener("mouseleave", () => {
      /* Animate back, then remove attribute */
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--ty", "0px");
      card.style.setProperty("--ts", "1");
      setTimeout(() => {
        card.removeAttribute("data-tilting");
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
        card.style.removeProperty("--ty");
        card.style.removeProperty("--ts");
      }, 300);
    });
  });
})();


/* ─────────────────────────────────────────
   FLOWING LINES — pause when section off-screen
   ───────────────────────────────────────── */
(function initFlowLines() {
  const wrappers = document.querySelectorAll(".flow-line-wrap");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const line = entry.target.querySelector(".flow-line");
        if (line) line.style.animationPlayState =
          entry.isIntersecting ? "running" : "paused";
      });
    },
    { threshold: 0 }
  );
  wrappers.forEach((w) => {
    const line = w.querySelector(".flow-line");
    if (line) line.style.animationPlayState = "paused";
    observer.observe(w);
  });
})();


/* ─────────────────────────────────────────
   CONSOLE EASTER EGG
   ───────────────────────────────────────── */
console.log("%c👋 Hey there, curious developer!", "font-size:16px;font-weight:bold;color:#c9a84c;");
console.log("%cThis portfolio was hand-crafted with HTML, CSS & vanilla JS.\nInterested in working together? Reach out!", "font-size:13px;color:#9a9690;");
