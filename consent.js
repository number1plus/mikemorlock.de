/*
 * Consent banner + Google Analytics 4 for mikemorlock.de
 * - GA is loaded only AFTER the visitor clicks "Accept" (no requests to Google before).
 * - Ads storage, ad user data, ad personalization and Google signals stay off.
 * - The choice is stored for 12 months in localStorage ("mm-consent") and can be changed
 *   at any time via "Privacy settings" in the footer.
 */
(function () {
  "use strict";

  var GA_ID = "G-V34VX6T7RR";
  var KEY = "mm-consent";
  var VERSION = 1;
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000; // ask again after 12 months
  var COOKIE_DAYS = 60; // _ga cookie lifetime, matches 2-month retention in GA

  var root = document.documentElement;
  var lang = (root.lang === "de" || (navigator.language || "").toLowerCase().indexOf("de") === 0) ? "de" : "en";
  var base = (function () {
    var s = document.currentScript && document.currentScript.getAttribute("src");
    return s ? s.replace(/consent\.js.*$/, "") : "/";
  })();

  var T = {
    en: {
      label: "Privacy settings",
      title: "Privacy settings",
      text:
        "With your consent I use Google Analytics to see how visitors use this website. " +
        "This sets cookies and transfers data to Google, possibly to the USA. " +
        "You can change your choice at any time via “Privacy settings” at the bottom of each page.",
      more: "Privacy Policy",
      accept: "Accept",
      decline: "Decline",
    },
    de: {
      label: "Datenschutz-Einstellungen",
      title: "Datenschutz-Einstellungen",
      text:
        "Mit Ihrer Einwilligung nutze ich Google Analytics, um zu sehen, wie Besucher diese Website nutzen. " +
        "Dabei werden Cookies gesetzt und Daten an Google übermittelt, ggf. auch in die USA. " +
        "Sie können Ihre Wahl jederzeit über „Datenschutz-Einstellungen“ unten auf jeder Seite ändern.",
      more: "Datenschutzerklärung",
      accept: "Akzeptieren",
      decline: "Ablehnen",
    },
  }[lang];

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!v || v.v !== VERSION || Date.now() - v.ts > MAX_AGE) return null;
      return v;
    } catch (e) {
      return null;
    }
  }

  function write(analytics) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: VERSION, analytics: !!analytics, ts: Date.now() }));
    } catch (e) {}
  }

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("set", "ads_data_redaction", true);
    gtag("js", new Date());
    gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: COOKIE_DAYS * 24 * 60 * 60,
      cookie_flags: "SameSite=Lax;Secure",
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }

  function removeGACookies() {
    var host = location.hostname;
    var domains = ["", host, "." + host, "." + host.replace(/^www\./, "")];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga/.test(name)) {
        domains.forEach(function (d) {
          document.cookie =
            name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  var banner = null;
  var lastFocus = null;

  function close() {
    if (!banner) return;
    banner.hidden = true;
    root.classList.remove("consent-open");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function choose(analytics) {
    var before = read();
    write(analytics);
    if (analytics) {
      loadGA();
    } else {
      if (window.gtag) {
        gtag("consent", "update", { analytics_storage: "denied" });
      }
      removeGACookies();
      window["ga-disable-" + GA_ID] = true;
      // GA was running on this page: reload so that nothing keeps tracking.
      if (loaded || (before && before.analytics)) {
        close();
        location.reload();
        return;
      }
    }
    close();
  }

  function build() {
    banner = document.createElement("section");
    banner.className = "consent";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-labelledby", "consent-title");
    banner.hidden = true;
    banner.innerHTML =
      '<div class="consent__inner">' +
      '<h2 class="consent__title" id="consent-title">' + T.title + "</h2>" +
      '<p class="consent__text">' + T.text + ' <a href="' + base + (lang === "de" ? "de/datenschutz/" : "privacy-policy/") + '#analytics">' + T.more + "</a></p>" +
      '<div class="consent__actions">' +
      '<button type="button" class="consent__btn" data-consent="decline">' + T.decline + "</button>" +
      '<button type="button" class="consent__btn" data-consent="accept">' + T.accept + "</button>" +
      "</div></div>";
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("[data-consent]");
      if (b) choose(b.getAttribute("data-consent") === "accept");
    });
    document.body.appendChild(banner);
  }

  function open(focusBanner) {
    if (!banner) build();
    lastFocus = document.activeElement;
    banner.hidden = false;
    root.classList.add("consent-open");
    if (focusBanner) {
      var first = banner.querySelector("[data-consent]");
      if (first) first.focus();
    }
  }

  function addFooterLink() {
    var target = document.querySelector(".legal-footer .mike") || document.querySelector(".legal-footer");
    if (!target || target.querySelector(".consent-link")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "consent-link";
    btn.textContent = T.label;
    btn.addEventListener("click", function () {
      open(true);
    });
    target.appendChild(document.createTextNode(" · "));
    target.appendChild(btn);
  }

  function init() {
    addFooterLink();
    var c = read();
    if (c && c.analytics) loadGA();
    else if (!c) open(false);
  }

  window.mmConsent = { open: function () { open(true); } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
