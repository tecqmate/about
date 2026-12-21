/* Arvind Sharma — portfolio interactions (no dependencies). */
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Mobile navigation */
    var toggle = document.querySelector(".nav-toggle");
    var menu = document.getElementById("primary-menu");

    if (toggle && menu) {
        var setMenu = function (open) {
            menu.classList.toggle("is-open", open);
            toggle.classList.toggle("is-open", open);
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
        };

        toggle.addEventListener("click", function () {
            setMenu(toggle.getAttribute("aria-expanded") !== "true");
        });

        menu.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () { setMenu(false); });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") setMenu(false);
        });

        window.addEventListener("resize", function () {
            if (window.innerWidth > 920) setMenu(false);
        });
    }

    /* Light / dark theme */
    var root = document.documentElement;
    var themeToggle = document.getElementById("themeToggle");

    var applyTheme = function (theme, persist) {
        root.dataset.theme = theme;
        var next = theme === "dark" ? "light" : "dark";

        if (themeToggle) {
            themeToggle.setAttribute("aria-label", "Switch to " + next + " mode");
            themeToggle.title = "Switch to " + next + " mode";
        }

        var metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0f172a" : "#f8fafc");

        if (persist) {
            try { localStorage.setItem("theme", theme); } catch (error) { /* storage unavailable */ }
        }
    };

    applyTheme(root.dataset.theme || "dark", false);

    if (themeToggle) {
        themeToggle.addEventListener("click", function () {
            applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
        });
    }

    var systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    if (systemTheme.addEventListener) {
        systemTheme.addEventListener("change", function (event) {
            var saved = null;
            try { saved = localStorage.getItem("theme"); } catch (error) { /* storage unavailable */ }
            if (!saved) applyTheme(event.matches ? "dark" : "light", false);
        });
    }

    /* Scroll reveal */
    var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!reduceMotion && "IntersectionObserver" in window) {
        var revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
        reveals.forEach(function (element) { revealObserver.observe(element); });
    } else {
        reveals.forEach(function (element) { element.classList.add("is-visible"); });
    }

    /* Highlight the section currently in view */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link[href^='#']"));
    var sections = navLinks.map(function (link) {
        return document.querySelector(link.getAttribute("href"));
    }).filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
        var sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                navLinks.forEach(function (link) {
                    link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
                });
            });
        }, { rootMargin: "-30% 0px -62% 0px", threshold: 0 });
        sections.forEach(function (section) { sectionObserver.observe(section); });
    }

    /* Animate the impact metrics once, when they come into view */
    var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
    var runCounter = function (element) {
        var target = parseFloat(element.getAttribute("data-count"));
        var decimals = parseInt(element.getAttribute("data-decimals") || "0", 10);
        var prefix = element.getAttribute("data-prefix") || "";
        var suffix = element.getAttribute("data-suffix") || "";
        var duration = 1300;
        var start = null;

        if (isNaN(target)) return;

        var draw = function (fraction) {
            var value = target * fraction;
            element.textContent = prefix + (decimals ? value.toFixed(decimals) : Math.round(value)) + suffix;
        };

        if (reduceMotion) { draw(1); return; }

        var step = function (timestamp) {
            if (start === null) start = timestamp;
            var progress = Math.min((timestamp - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            draw(eased);
            if (progress < 1) window.requestAnimationFrame(step);
        };

        draw(0);
        window.requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
        var counterObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                runCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.5 });
        counters.forEach(function (element) { counterObserver.observe(element); });
    }

    /* Accessible tech-stack tabs */
    var tabList = document.querySelector("[role='tablist']");
    if (tabList) {
        var tabs = Array.prototype.slice.call(tabList.querySelectorAll("[role='tab']"));
        var activateTab = function (tab) {
            tabs.forEach(function (item) {
                var selected = item === tab;
                item.classList.toggle("is-active", selected);
                item.setAttribute("aria-selected", selected ? "true" : "false");
                item.setAttribute("tabindex", selected ? "0" : "-1");
                var panel = document.getElementById(item.getAttribute("aria-controls"));
                if (panel) panel.hidden = !selected;
            });
        };

        tabs.forEach(function (tab, index) {
            tab.addEventListener("click", function () { activateTab(tab); });
            tab.addEventListener("keydown", function (event) {
                var next = null;
                if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
                else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = tabs.length - 1;
                if (next !== null) {
                    event.preventDefault();
                    activateTab(tabs[next]);
                    tabs[next].focus();
                }
            });
        });
    }

    /* Back to top */
    var toTop = document.querySelector(".to-top");
    if (toTop) {
        var updateToTop = function () {
            toTop.classList.toggle("is-visible", window.scrollY > 500);
        };
        window.addEventListener("scroll", updateToTop, { passive: true });
        updateToTop();
        toTop.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        });
    }

    /* Contact form: build a prefilled email rather than pretending to submit */
    var form = document.getElementById("contactForm");
    var formStatus = document.getElementById("formStatus");

    if (form && formStatus) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!form.reportValidity()) return;

            var data = new FormData(form);
            var name = String(data.get("name") || "").trim();
            var email = String(data.get("email") || "").trim();
            var type = String(data.get("projectType") || "Project enquiry").trim();
            var message = String(data.get("message") || "").trim();

            var subject = "Portfolio enquiry — " + type + " — " + name;
            var body = [
                "Hi Arvind,",
                "",
                message,
                "",
                "— " + name,
                "Email: " + email,
                "Engagement type: " + type
            ].join("\n");

            formStatus.textContent = "Your email app should open with everything prefilled. If nothing happens, email tecqmat@gmail.com directly.";
            window.location.href = "mailto:tecqmat@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        });
    }

    /* Footer year */
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
})();
