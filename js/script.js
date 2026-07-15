// Air Sea Freight (Cambodia) Co., Ltd. — shared site behaviour

(function () {
  "use strict";

  // ---------- Mobile nav toggle ----------
  var toggle = document.querySelector(".hamburger");
  var links = document.querySelector(".nav-links");

  if (toggle && links) {
    var closeNav = function () {
      links.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    };

    toggle.addEventListener("click", function () {
      var isOpen = links.classList.toggle("is-open");
      toggle.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("nav-open", isOpen);
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) {
        closeNav();
        toggle.focus();
      }
    });
  }

  // ---------- Sticky header shadow on scroll ----------
  var header = document.querySelector(".site-header");

  if (header) {
    var updateHeaderShadow = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 4);
    };
    updateHeaderShadow();
    window.addEventListener("scroll", updateHeaderShadow, { passive: true });
  }

  // ---------- Scroll-reveal ----------
  var revealEls = document.querySelectorAll(".reveal");
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealEls.length && !prefersReducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");

    var revealNow = function () {
      revealEls.forEach(function (el) {
        el.classList.add("reveal-visible");
      });
    };

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });

    // Safety net: never leave content permanently invisible if the
    // observer doesn't fire for some elements (seen intermittently on
    // iOS Safari).
    setTimeout(revealNow, 2500);
  }

  // ---------- Contact form ----------
  // NOTE: no backend/email service was specified for this site, so this
  // performs client-side validation only and shows a status message.
  // Wire this up to a real endpoint (e.g. a form-handling service or
  // your own backend) before relying on it to deliver messages.
  var form = document.getElementById("contact-form");
  var statusBox = document.getElementById("form-status");

  if (form && statusBox) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = form.querySelector("#name").value.trim();
      var email = form.querySelector("#email").value.trim();
      var message = form.querySelector("#message").value.trim();
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      statusBox.classList.remove("success", "error", "is-visible");

      if (!name || !email || !message) {
        statusBox.textContent = "Please fill in your name, email, and message.";
        statusBox.classList.add("error", "is-visible");
        return;
      }

      if (!emailPattern.test(email)) {
        statusBox.textContent = "Please enter a valid email address.";
        statusBox.classList.add("error", "is-visible");
        return;
      }

      // Fallback: open a pre-filled email to the company address.
      var subject = encodeURIComponent("Website enquiry from " + name);
      var body = encodeURIComponent(message + "\n\nFrom: " + name + " (" + email + ")");
      window.location.href = "mailto:info@asfcambodia.com?subject=" + subject + "&body=" + body;

      statusBox.textContent = "Opening your email app to send this message to info@asfcambodia.com...";
      statusBox.classList.add("success", "is-visible");
      form.reset();
    });
  }

  // ---------- Service worker registration ----------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function (err) {
        console.warn("Service worker registration failed:", err);
      });
    });
  }
})();
