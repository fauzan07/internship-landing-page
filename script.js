(function () {
  "use strict";

  var WA_NUMBER = "918097603225";
  var FORM_URL = "https://forms.gle/TTjbinU17VsJBmZD9";
  var STORE_KEY = "iip-track";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Mobile nav ---------- */
  var toggle = $(".nav-toggle");
  var menu = $("#nav-menu");
  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
  }
  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    menu.classList.toggle("is-open", !open);
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- Track picker ---------- */
  var tracks = $$(".track");
  var pickBar = $(".pick-bar");
  var pickLabel = $(".js-pick-label");

  function waLink(track) {
    var msg = track
      ? "Hi, I'm interested in the " + track + " internship. Please share the details."
      : "Hi, I'd like to know more about the internship program.";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  function setTrack(name, save) {
    tracks.forEach(function (t) {
      var on = t.dataset.track === name;
      t.setAttribute("aria-checked", String(on));
      t.tabIndex = on || (!name && t === tracks[0]) ? 0 : -1;
    });

    $$(".js-whatsapp").forEach(function (a) { a.href = waLink(name); });
    $$(".js-apply-label").forEach(function (a) {
      a.textContent = name ? "Apply for " + name : "Apply now";
    });

    if (name) {
      pickLabel.innerHTML = "";
      pickLabel.append("You picked ");
      var b = document.createElement("strong");
      b.textContent = name;
      pickLabel.append(b, ".");
    } else {
      pickLabel.textContent = "No track selected yet. You can also decide later.";
    }
    pickBar.classList.toggle("is-picked", !!name);

    if (save) {
      try { localStorage.setItem(STORE_KEY, name || ""); } catch (e) {}
    }
  }

  tracks.forEach(function (t, i) {
    t.addEventListener("click", function () {
      var already = t.getAttribute("aria-checked") === "true";
      setTrack(already ? "" : t.dataset.track, true);
    });
    // Arrow-key navigation, as expected for a radio group
    t.addEventListener("keydown", function (e) {
      var dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      var next = tracks[(i + dir + tracks.length) % tracks.length];
      next.focus();
      setTrack(next.dataset.track, true);
    });
  });

  var saved = "";
  try { saved = localStorage.getItem(STORE_KEY) || ""; } catch (e) {}
  if (!tracks.some(function (t) { return t.dataset.track === saved; })) saved = "";
  setTrack(saved, false);

  /* ---------- Journey year tabs ---------- */
  var years = $$(".year");
  var stageImg = $(".js-journey-img");

  function showYear(btn) {
    years.forEach(function (y) {
      var on = y === btn;
      y.setAttribute("aria-selected", String(on));
      y.tabIndex = on ? 0 : -1;
    });
    if (stageImg.getAttribute("src") === btn.dataset.src) return;
    stageImg.classList.add("is-fading");
    var pre = new Image();
    pre.onload = pre.onerror = function () {
      stageImg.src = btn.dataset.src;
      stageImg.alt = btn.dataset.alt;
      stageImg.classList.remove("is-fading");
    };
    pre.src = btn.dataset.src;
  }
  years.forEach(function (y, i) {
    y.tabIndex = y.getAttribute("aria-selected") === "true" ? 0 : -1;
    y.addEventListener("click", function () { showYear(y); });
    y.addEventListener("keydown", function (e) {
      var dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      var next = years[(i + dir + years.length) % years.length];
      next.focus();
      showYear(next);
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $(".lightbox");
  var lbImg = $("img", lb);
  $(".journey-stage").addEventListener("click", function () {
    lbImg.src = stageImg.src;
    lbImg.alt = stageImg.alt;
    if (typeof lb.showModal === "function") lb.showModal();
    else window.open(stageImg.src, "_blank");
  });
  $(".lightbox-close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });

  /* ---------- Video facades (load YouTube only on click) ---------- */
  $$(".video").forEach(function (v) {
    var id = v.dataset.id;
    v.style.backgroundImage = "url(https://i.ytimg.com/vi/" + id + "/hqdefault.jpg)";
    v.addEventListener("click", function () {
      if (v.classList.contains("is-playing")) return;
      // pause any other playing video
      $$(".video.is-playing").forEach(function (o) {
        o.classList.remove("is-playing");
        o.innerHTML = "";
      });
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      f.title = v.getAttribute("aria-label");
      f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      v.appendChild(f);
      v.classList.add("is-playing");
    });
  });

  var rail = $(".js-rail");
  function scrollRail(dir) {
    var card = $(".video", rail);
    var step = card ? card.getBoundingClientRect().width + 20 : 300;
    rail.scrollBy({ left: dir * step, behavior: "smooth" });
  }
  $(".js-scroll-prev").addEventListener("click", function () { scrollRail(-1); });
  $(".js-scroll-next").addEventListener("click", function () { scrollRail(1); });

  /* ---------- Mobile sticky bar: show after the hero, hide near the final CTA ---------- */
  var bar = $(".mobile-bar");
  var hero = $(".hero");
  var applyBand = $(".apply");
  if ("IntersectionObserver" in window) {
    var heroVisible = true, applyVisible = false;
    var update = function () { bar.classList.toggle("is-visible", !heroVisible && !applyVisible); };
    new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; update(); }).observe(hero);
    new IntersectionObserver(function (es) { applyVisible = es[0].isIntersecting; update(); }).observe(applyBand);
  }
})();
