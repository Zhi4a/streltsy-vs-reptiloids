/* Стрельцы против Рептилоидов — интерактив публичной страницы. Без внешних библиотек. */
(function () {
  "use strict";

  var cfg = Object.assign(
    { version: "0.8.1", googlePlayUrl: "", appStoreUrl: "" },
    window.GAME_SITE || {}
  );
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- Версия и год ------------------------------------------------------------ */
  $$("[data-version]").forEach(function (el) { el.textContent = cfg.version; });
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* --- Кнопки магазинов: «скоро» превращается в ссылку из config.js ------------ */
  var stores = {
    "google-play": { url: cfg.googlePlayUrl, live: "Доступно в", soon: "Скоро в", name: "Google Play" },
    "app-store": { url: cfg.appStoreUrl, live: "Доступно в", soon: "Скоро в", name: "App Store" }
  };
  var liveStores = [];
  $$("[data-store]").forEach(function (el) {
    var d = stores[el.getAttribute("data-store")];
    if (!d) return;
    var small = $("small", el);
    var strong = $("strong", el);
    if (d.url) {
      liveStores.push(d.name);
      el.setAttribute("href", d.url);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
      el.classList.remove("is-soon");
      el.classList.add("is-live");
      el.removeAttribute("aria-disabled");
      el.removeAttribute("title");
      el.removeAttribute("tabindex");
      if (small) small.textContent = d.live;
      if (strong) strong.textContent = d.name;
    } else {
      el.classList.add("is-soon");
      el.setAttribute("aria-disabled", "true");
      el.setAttribute("title", "Релиз ещё готовится — следи за обновлениями страницы");
      if (small) small.textContent = d.soon;
      if (strong) strong.textContent = d.name;
      if (el.tagName === "A") {
        el.setAttribute("href", "#release");
        el.addEventListener("click", function (e) {
          if (el.getAttribute("aria-disabled") === "true") {
            e.preventDefault();
            var anchor = document.getElementById("release");
            if (anchor) anchor.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
          }
        });
      }
    }
  });
  $$("[data-store-note]").forEach(function (el) {
    if (liveStores.length === 2) el.textContent = "Уже в Google Play и App Store";
    else if (liveStores.length === 1) el.textContent = "Уже в " + liveStores[0];
    else el.textContent = "Версия " + cfg.version + " · релиз готовится";
  });

  /* --- Шапка: фон при прокрутке, мобильное меню, подсветка раздела ------------- */
  var header = $(".site-header");
  var navToggle = $(".nav-toggle");
  var nav = $("#primary-nav");

  var closeNav = function () {
    if (!navToggle) return;
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      document.body.classList.toggle("nav-open", !open);
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
    document.addEventListener("click", function (e) {
      if (document.body.classList.contains("nav-open") && !e.target.closest(".site-header")) closeNav();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  var syncHeader = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  syncHeader();

  var clearSpyAtTop = function () {
    if (!spySections || !spySections.length) return;
    var firstTop = spySections[0].getBoundingClientRect().top + window.scrollY;
    if (window.scrollY < firstTop - 160) {
      navLinks.forEach(function (a) { a.classList.remove("is-active"); });
    }
  };
  clearSpyAtTop();

  var scrollTicking = false;
  window.addEventListener("scroll", function () {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      syncHeader();
      clearSpyAtTop();
      scrollTicking = false;
    });
  }, { passive: true });

  var navLinks = $$('#primary-nav a[href^="#"]');
  var spySections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    spySections.forEach(function (s) { spy.observe(s); });
  }
  clearSpyAtTop();

  /* --- Звёздное небо в hero: пиксельные звёзды + параллакс --------------------- */
  var starsHost = $(".hero-pixels");
  if (starsHost && !reduceMotion) {
    var seed = 20261222;
    var rnd = function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    var stars = "";
    for (var i = 0; i < 44; i += 1) {
      var x = (rnd() * 100).toFixed(2);
      var y = (rnd() * 72).toFixed(2);
      var roll = rnd();
      var size = roll > 0.86 ? 6 : (roll > 0.5 ? 4 : 2);
      var delay = (rnd() * 6).toFixed(2);
      var dur = (2.8 + rnd() * 4).toFixed(2);
      stars += '<i style="left:' + x + '%;top:' + y + '%;width:' + size + "px;height:" + size +
        "px;animation-delay:-" + delay + "s;animation-duration:" + dur + 's"></i>';
    }
    starsHost.innerHTML = stars;
  }

  var heroBg = $(".hero-bg");
  if (heroBg && !reduceMotion) {
    var parallaxTicking = false;
    var frame = function () {
      parallaxTicking = false;
      var y = window.scrollY;
      if (y < window.innerHeight * 1.25) {
        heroBg.style.transform = "translate3d(0," + (y * 0.16).toFixed(1) + "px,0) scale(1.06)";
      }
    };
    window.addEventListener("scroll", function () {
      if (parallaxTicking) return;
      parallaxTicking = true;
      window.requestAnimationFrame(frame);
    }, { passive: true });
  }

  /* --- Появление блоков при прокрутке ------------------------------------------ */
  var revealEls = $$(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add("is-visible");
          obs.unobserve(en.target);
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* --- Арсенал: переключатель стороны ------------------------------------------ */
  var weaponsRoot = $("#weapons");
  var factionBtns = $$("[data-faction-btn]");
  if (weaponsRoot && factionBtns.length) {
    var factionHint = $("[data-faction-hint]");
    var hints = {
      streltsy: "Сейчас показаны названия стрельцов. Нажми «Рептилоиды», чтобы увидеть арсенал ящеров.",
      reptiloid: "Сейчас показаны названия рептилоидов. Особое оружие зависит от модели бойца."
    };
    var setFaction = function (faction) {
      if (!hints[faction]) faction = "streltsy";
      weaponsRoot.setAttribute("data-faction", faction);
      factionBtns.forEach(function (b) {
        var on = b.getAttribute("data-faction-btn") === faction;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      if (factionHint) factionHint.textContent = hints[faction];
    };
    factionBtns.forEach(function (b) {
      b.addEventListener("click", function () { setFaction(b.getAttribute("data-faction-btn")); });
    });
    setFaction("streltsy");
  }

  /* --- Галерея: фильтры и лайтбокс --------------------------------------------- */
  var gallery = $("#shots-grid");
  var shots = gallery ? $$(".shot", gallery) : [];
  var filterBtns = $$("[data-filter]");
  if (gallery && shots.length && filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        shots.forEach(function (s) {
          s.hidden = !(f === "all" || s.getAttribute("data-cat") === f);
        });
      });
    });
  }

  var lb = $("#lightbox");
  if (lb && shots.length) {
    var lbImg = $(".lb-img", lb);
    var lbCap = $(".lb-caption", lb);
    var lbCount = $(".lb-count", lb);
    var lbClose = $(".lb-close", lb);
    var lbPrev = $(".lb-prev", lb);
    var lbNext = $(".lb-next", lb);
    var visibleShots = [];
    var current = 0;
    var lastFocus = null;

    var preloadNeighbors = function () {
      if (visibleShots.length < 2) return;
      [current - 1, current + 1].forEach(function (i) {
        var s = visibleShots[(i + visibleShots.length) % visibleShots.length];
        var img = $("img", s);
        if (img) { var pre = new Image(); pre.src = img.currentSrc || img.src; }
      });
    };
    var showShot = function (i) {
      current = (i + visibleShots.length) % visibleShots.length;
      var s = visibleShots[current];
      var img = $("img", s);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      lbCap.textContent = s.getAttribute("data-caption") || img.alt || "";
      lbCount.textContent = (current + 1) + " / " + visibleShots.length;
      preloadNeighbors();
    };
    var openLb = function (shot) {
      visibleShots = shots.filter(function (s) { return !s.hidden; });
      lastFocus = document.activeElement;
      showShot(visibleShots.indexOf(shot));
      lb.hidden = false;
      document.body.classList.add("lb-open");
      window.requestAnimationFrame(function () { lb.classList.add("is-open"); });
      lbClose.focus();
    };
    var closeLb = function () {
      lb.classList.remove("is-open");
      lb.hidden = true;
      document.body.classList.remove("lb-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    shots.forEach(function (s) {
      var btn = $(".shot-btn", s);
      if (btn) btn.addEventListener("click", function () { openLb(s); });
    });
    lbClose.addEventListener("click", closeLb);
    lbPrev.addEventListener("click", function () { showShot(current - 1); });
    lbNext.addEventListener("click", function () { showShot(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); closeLb(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); showShot(current - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); showShot(current + 1); }
      else if (e.key === "Tab") {
        var stops = [lbClose, lbPrev, lbNext];
        var first = stops[0];
        var last = stops[stops.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* --- Управление: вкладки Телефон / Google TV / ПК ---------------------------- */
  var tabs = $$('[role="tab"]');
  if (tabs.length) {
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus({ preventScroll: true });
    };
    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () { selectTab(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(idx + 1) % tabs.length];
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(idx - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
  }

  /* --- Кнопки «Скопировать» (пресс-кит) ---------------------------------------- */
  var copyText = function (text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy")); }
      catch (err) { reject(err); }
      document.body.removeChild(ta);
    });
  };
  $$("[data-copy-target]").forEach(function (btn) {
    var initial = btn.textContent;
    btn.addEventListener("click", function () {
      var target = document.querySelector(btn.getAttribute("data-copy-target"));
      if (!target) return;
      copyText(target.innerText.trim()).then(function () {
        btn.textContent = "Скопировано";
        btn.classList.add("is-copied");
      }, function () {
        btn.textContent = "Не вышло";
      }).then(function () {
        window.setTimeout(function () { btn.textContent = initial; btn.classList.remove("is-copied"); }, 1900);
      });
    });
  });
})();
