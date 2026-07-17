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

    // Stagger cards that sit side-by-side in the same grid so they cascade
    // in rather than all popping at once.
    var staggerParents = [".grid", ".vehicle-grid", ".trust-strip", ".process-grid"];
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      if (!parent || !staggerParents.some(function (sel) { return parent.matches(sel); })) return;
      var siblings = Array.prototype.filter.call(parent.children, function (child) {
        return child.classList.contains("reveal");
      });
      var index = siblings.indexOf(el);
      if (index > 0) el.style.setProperty("--reveal-delay", Math.min(index * 70, 280) + "ms");
    });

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

  // ---------- Vehicle showcase: scroll-triggered entrance ----------
  var vehicleCards = document.querySelectorAll(".vehicle-card");

  if (vehicleCards.length) {
    if (!prefersReducedMotion && "IntersectionObserver" in window) {
      var vehicleObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              vehicleObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      vehicleCards.forEach(function (card) {
        vehicleObserver.observe(card);
      });
    } else {
      // Reduced motion (or no IO support): show immediately, no drive/fly/sail-in.
      vehicleCards.forEach(function (card) {
        card.classList.add("is-visible");
      });
    }
  }

  // ---------- Vehicle showcase: self-drawing route ----------
  var routePath = document.querySelector("[data-route] .vehicle-route-path");

  if (routePath && !prefersReducedMotion && "IntersectionObserver" in window) {
    var routeLength = routePath.getTotalLength();
    routePath.style.strokeDasharray = routeLength;
    routePath.style.strokeDashoffset = routeLength;

    var routeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            routePath.classList.add("is-drawing");
            requestAnimationFrame(function () {
              routePath.style.strokeDashoffset = 0;
            });
            routeObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    routeObserver.observe(routePath.closest(".vehicle-route"));
  }

  // ---------- Vehicle showcase: pointer tilt (fine pointers only) ----------
  var vehicleStages = document.querySelectorAll(".vehicle-stage");

  if (vehicleStages.length && !prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    vehicleStages.forEach(function (stage) {
      stage.addEventListener("pointermove", function (e) {
        var rect = stage.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        stage.style.setProperty("--tilt-y", (px * 16).toFixed(2) + "deg");
        stage.style.setProperty("--tilt-x", (py * -16).toFixed(2) + "deg");
      });
      stage.addEventListener("pointerleave", function () {
        stage.style.setProperty("--tilt-y", "0deg");
        stage.style.setProperty("--tilt-x", "0deg");
      });
    });
  }

  // ---------- Magnetic hero buttons (fine pointers only) ----------
  var magneticButtons = document.querySelectorAll(".hero-actions .btn");

  if (magneticButtons.length && !prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    magneticButtons.forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var rect = btn.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        btn.style.transform = "translate(" + (px * 10).toFixed(1) + "px, " + (py * 10).toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });
  }

  // ---------- Hero parallax ----------
  var parallaxEls = document.querySelectorAll("[data-parallax]");

  if (parallaxEls.length && !prefersReducedMotion) {
    var heroEl = document.querySelector(".hero");
    var parallaxTicking = false;

    var updateParallax = function () {
      parallaxTicking = false;
      if (!heroEl) return;
      var rect = heroEl.getBoundingClientRect();
      var progress = Math.min(Math.max(-rect.top / (rect.height || 1), 0), 1);
      parallaxEls.forEach(function (el) {
        var depth = parseFloat(el.getAttribute("data-parallax")) || 0;
        var offset = progress * Math.min(depth * rect.height, 70);
        el.style.transform = "translateY(" + offset.toFixed(1) + "px)";
      });
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!parallaxTicking) {
          parallaxTicking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();
  }

  // ---------- Scrollspy navigation ----------
  var scrollspyNav = document.querySelector("[data-scrollspy]");

  if (scrollspyNav) {
    var scrollspyLinks = Array.prototype.slice.call(scrollspyNav.querySelectorAll("[data-scrollspy-link]"));
    var scrollspySections = scrollspyLinks
      .map(function (link) {
        return document.querySelector(link.getAttribute("href"));
      })
      .filter(Boolean);

    var isDesktopRail = function () {
      return window.matchMedia("(min-width: 1024px)").matches;
    };

    var setIndicator = function (link) {
      if (isDesktopRail()) {
        scrollspyNav.style.setProperty("--pill-y", link.offsetTop + "px");
        scrollspyNav.style.setProperty("--pill-h", link.offsetHeight + "px");
      } else {
        scrollspyNav.style.setProperty("--pill-x", link.offsetLeft + "px");
        scrollspyNav.style.setProperty("--pill-w", link.offsetWidth + "px");
        link.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
      }
    };

    var setActiveLink = function (index) {
      scrollspyLinks.forEach(function (link, i) {
        var active = i === index;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
          setIndicator(link);
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    var headerOffset = function () {
      var headerEl = document.querySelector(".site-header");
      var base = headerEl ? headerEl.offsetHeight : 72;
      return isDesktopRail() ? base : base + scrollspyNav.offsetHeight;
    };

    scrollspyLinks.forEach(function (link, index) {
      link.addEventListener("click", function (e) {
        var target = scrollspySections[index];
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - headerOffset() - 8;
        window.scrollTo({ top: top, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    });

    var activeSectionIndex = 0;
    var spyObserver;

    var setupSpyObserver = function () {
      if (spyObserver) spyObserver.disconnect();
      // A thin trigger line is fragile: a click-driven scroll lands the
      // target a few px past it (see the -8 offset above) and never
      // registers. Use a band with real height instead so both click
      // navigation and natural scrolling land inside it reliably.
      var offset = headerOffset();
      var bandHeight = 140;
      var bottomMargin = Math.max(window.innerHeight - offset - bandHeight, 0);
      spyObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              activeSectionIndex = scrollspySections.indexOf(entry.target);
            }
          });
          setActiveLink(activeSectionIndex);
        },
        { rootMargin: "-" + offset + "px 0px -" + bottomMargin + "px 0px", threshold: 0 }
      );
      scrollspySections.forEach(function (section) {
        spyObserver.observe(section);
      });
    };

    if ("IntersectionObserver" in window && scrollspySections.length) {
      setupSpyObserver();
      setActiveLink(0);

      var resizeTimer;
      window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(setupSpyObserver, 200);
      });
      window.addEventListener("load", function () {
        setActiveLink(activeSectionIndex);
      });
    }
  }

  // ---------- FAQ accordion ----------
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));

  faqItems.forEach(function (item) {
    var question = item.querySelector(".faq-question");
    if (!question) return;
    question.addEventListener("click", function () {
      var willOpen = !item.classList.contains("is-open");
      faqItems.forEach(function (other) {
        other.classList.remove("is-open");
        var otherQuestion = other.querySelector(".faq-question");
        if (otherQuestion) otherQuestion.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        question.setAttribute("aria-expanded", "true");
      }
    });
  });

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
