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

  // ---------- Scrollspy nav ----------
  var scrollspyNav = document.querySelector(".scrollspy-nav");

  if (scrollspyNav && "IntersectionObserver" in window) {
    var spyLinks = Array.prototype.slice.call(scrollspyNav.querySelectorAll(".scrollspy-link"));
    var indicator = scrollspyNav.querySelector(".scrollspy-indicator");
    var spySections = spyLinks
      .map(function (link) {
        var id = link.getAttribute("href").slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);

    var setActiveLink = function (id) {
      spyLinks.forEach(function (link) {
        var isActive = link.getAttribute("href") === "#" + id;
        link.toggleAttribute("aria-current", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "true");
          if (indicator) {
            indicator.style.width = link.offsetWidth + "px";
            indicator.style.transform = "translateX(" + link.offsetLeft + "px)";
            scrollspyNav.classList.add("is-ready");
          }
          // Keep the active tab in view on the mobile horizontal strip.
          link.scrollIntoView({ block: "nearest", inline: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
        }
      });
    };

    if (spySections.length) {
      var spyObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          });
        },
        { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
      );
      spySections.forEach(function (section) {
        spyObserver.observe(section);
      });

      // Initialise the indicator against whichever tab is active on load.
      window.addEventListener("load", function () {
        var current = scrollspyNav.querySelector('.scrollspy-link[aria-current="true"]') || spyLinks[0];
        if (current) {
          setActiveLink(current.getAttribute("href").slice(1));
        }
      });
      window.addEventListener("resize", function () {
        var current = scrollspyNav.querySelector('.scrollspy-link[aria-current="true"]');
        if (current) {
          setActiveLink(current.getAttribute("href").slice(1));
        }
      });
    }
  }

  // ---------- Animated stat counters ----------
  var counters = document.querySelectorAll(".counter");

  if (counters.length) {
    var animateCounter = function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";

      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }

      var duration = 1200;
      var start = null;

      var step = function (timestamp) {
        if (start === null) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach(function (el) {
        counterObserver.observe(el);
      });
    } else {
      counters.forEach(animateCounter);
    }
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
