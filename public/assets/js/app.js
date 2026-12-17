/* ==========================================================================
   DASTARKHAN — LANDING PAGE
   --------------------------------------------------------------------------
   Menu filters + search + sort, bag wiring, 3D hero parallax and card tilt,
   specials carousel, gallery lightbox, reviews, booking form, open/closed
   badge, reveal animations.
   ========================================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  var finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call(
      (root || document).querySelectorAll(selector)
    );
  };

  /* -------------------------------------------------------------- helpers */

  function todaysISO() {
    var now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function prettyTime(value) {
    var parts = String(value || "").split(":");
    if (parts.length < 2) return value || "";
    var hours = parseInt(parts[0], 10);
    var minutes = parts[1];
    var suffix = hours >= 12 ? "PM" : "AM";
    var display = hours % 12 || 12;
    return display + ":" + minutes + " " + suffix;
  }

  function openStatus() {
    var hours = CONFIG.hours;
    var now = new Date();
    var minutesNow;

    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: hours.timezone || "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(now);
      var hourPart = parts.find(function (part) {
        return part.type === "hour";
      });
      var minutePart = parts.find(function (part) {
        return part.type === "minute";
      });
      minutesNow =
        parseInt(hourPart.value, 10) * 60 + parseInt(minutePart.value, 10);
    } catch (error) {
      minutesNow = now.getHours() * 60 + now.getMinutes();
    }

    var open = hours.open.split(":").map(Number);
    var close = hours.close.split(":").map(Number);
    var openMin = open[0] * 60 + open[1];
    var closeMin = close[0] * 60 + close[1];
    var isOpen;

    if (closeMin > openMin) {
      isOpen = minutesNow >= openMin && minutesNow < closeMin;
    } else {
      isOpen = minutesNow >= openMin || minutesNow < closeMin;
    }

    return {
      isOpen: isOpen,
      label: isOpen
        ? "Open now · closes " + prettyTime(hours.close)
        : "Closed · opens " + prettyTime(hours.open),
      short: isOpen ? "Open now" : "Closed",
    };
  }

  /* ------------------------------------------------------- open/close badge */

  function initOpenBadge() {
    var badge = $("#open-badge");
    if (!badge) return;

    function paint() {
      var status = openStatus();
      badge.classList.toggle("is-open", status.isOpen);
      badge.classList.toggle("is-closed", !status.isOpen);
      badge.innerHTML =
        '<span class="status-dot"></span><span>' + status.label + "</span>";
      badge.setAttribute(
        "title",
        "Opening hours: " +
          prettyTime(CONFIG.hours.open) +
          " – " +
          prettyTime(CONFIG.hours.close)
      );
    }

    paint();
    setInterval(paint, 60000);
  }

  /* ------------------------------------------------------------- navigation */

  function initNavigation() {
    var header = $("#site-nav");
    var toggle = $("#nav-toggle");
    var menu = $("#mobile-menu");

    function onScroll() {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      header.classList.toggle("is-menu-open", open);
      document.body.classList.toggle("no-scroll", open);
      toggle.innerHTML = open
        ? '<i data-lucide="x"></i>'
        : '<i data-lucide="menu"></i>';
      refreshIcons();
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    $$("a", menu).forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && menu.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  /* --------------------------------------------------------- hero parallax */

  function initHeroParallax() {
    var hero = $("#hero");
    if (!hero || !finePointer || reduceMotion) return;

    var frame = null;

    hero.addEventListener("pointermove", function (event) {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = null;
        var rect = hero.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        hero.style.setProperty("--tilt-x", (y * -9).toFixed(2) + "deg");
        hero.style.setProperty("--tilt-y", (x * 11).toFixed(2) + "deg");
        hero.style.setProperty("--float-x", (x * 18).toFixed(2) + "px");
        hero.style.setProperty("--float-y", (y * 18).toFixed(2) + "px");
      });
    });

    hero.addEventListener("pointerleave", function () {
      hero.style.setProperty("--tilt-x", "0deg");
      hero.style.setProperty("--tilt-y", "0deg");
      hero.style.setProperty("--float-x", "0px");
      hero.style.setProperty("--float-y", "0px");
    });
  }

  /* ------------------------------------------------------------- menu grid */

  var menuState = { cat: "all", q: "", veg: false, sort: "recommended" };
  var searchTimer = null;

  var BADGE_CLASS = {
    Bestseller: "badge--gold",
    New: "badge--sage",
    "Chef's Pick": "badge--cream",
    Combo: "badge--ember",
  };

  function spiceHTML(level) {
    var labels = { 0: "No chilli", 1: "Mild", 2: "Medium", 3: "Hot" };
    var flames = "";
    for (var i = 0; i < level; i += 1) {
      flames += '<i data-lucide="flame"></i>';
    }
    return (
      '<span class="spice spice--' +
      level +
      '" title="Spice level: ' +
      labels[level] +
      '">' +
      flames +
      "<span>" +
      labels[level] +
      "</span></span>"
    );
  }

  function vegMarkHTML(veg) {
    return (
      '<span class="veg-mark veg-mark--' +
      (veg ? "veg" : "nonveg") +
      '" role="img" title="' +
      (veg ? "Vegetarian" : "Non-vegetarian") +
      '" aria-label="' +
      (veg ? "Vegetarian" : "Non-vegetarian") +
      '"><span></span></span>'
    );
  }

  function actionsHTML(id) {
    var qty = Cart.qtyOf(id);
    var dish = findDish(id);
    var label = dish ? dish.name : "dish";
    if (!qty) {
      return (
        '<button class="add-btn" type="button" data-add="' +
        id +
        '" aria-label="Add ' +
        escapeHTML(label) +
        ' to bag">Add <i data-lucide="plus"></i></button>'
      );
    }
    return (
      '<div class="stepper" data-stepper="' +
      id +
      '">' +
      '<button type="button" data-dec="' +
      id +
      '" aria-label="Decrease ' +
      escapeHTML(label) +
      '"><i data-lucide="minus"></i></button>' +
      '<span aria-live="polite">' +
      qty +
      "</span>" +
      '<button type="button" data-inc="' +
      id +
      '" aria-label="Increase ' +
      escapeHTML(label) +
      '"><i data-lucide="plus"></i></button>' +
      "</div>"
    );
  }

  function syncQuantities() {
    $$("[data-actions]").forEach(function (wrap) {
      var id = wrap.getAttribute("data-actions");
      wrap.innerHTML = actionsHTML(id);
    });
    refreshIcons();
  }

  function dishCardHTML(dish) {
    var badge = dish.badge
      ? '<span class="badge ' +
        (BADGE_CLASS[dish.badge] || "badge--gold") +
        '">' +
        escapeHTML(dish.badge) +
        "</span>"
      : "";

    var oldPrice = dish.oldPrice
      ? '<s class="dish-card__old">' + money(dish.oldPrice) + "</s>"
      : "";

    return (
      '<article class="dish-card" data-id="' +
      dish.id +
      '">' +
      '<div class="dish-card__glare" aria-hidden="true"></div>' +
      '<div class="dish-card__media">' +
      '<img src="' +
      dish.image +
      '" alt="' +
      escapeHTML(dish.name) +
      '" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/assets/img/fallback-dish.svg\'">' +
      badge +
      vegMarkHTML(dish.veg) +
      (dish.serves
        ? '<span class="dish-card__serves">' + escapeHTML(dish.serves) + "</span>"
        : "") +
      "</div>" +
      '<div class="dish-card__body">' +
      '<div class="dish-card__head">' +
      "<h3>" +
      escapeHTML(dish.name) +
      "</h3>" +
      '<span class="dish-card__price">' +
      oldPrice +
      money(dish.price) +
      "</span>" +
      "</div>" +
      '<p class="dish-card__desc">' +
      escapeHTML(dish.description) +
      "</p>" +
      '<div class="dish-card__foot">' +
      spiceHTML(dish.spicy) +
      '<div class="dish-card__actions" data-actions="' +
      dish.id +
      '">' +
      actionsHTML(dish.id) +
      "</div>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function visibleDishes() {
    var query = menuState.q.trim().toLowerCase();

    var list = MENU.filter(function (dish) {
      if (menuState.cat !== "all" && dish.category !== menuState.cat) {
        return false;
      }
      if (menuState.veg && !dish.veg) return false;
      if (!query) return true;
      return (
        dish.name.toLowerCase().indexOf(query) !== -1 ||
        dish.description.toLowerCase().indexOf(query) !== -1 ||
        (MENU_CATEGORIES.find(function (cat) {
          return cat.id === dish.category;
        }) || { label: "" }).label
          .toLowerCase()
          .indexOf(query) !== -1
      );
    });

    if (menuState.sort === "price-asc") {
      list.sort(function (a, b) {
        return a.price - b.price;
      });
    } else if (menuState.sort === "price-desc") {
      list.sort(function (a, b) {
        return b.price - a.price;
      });
    } else if (menuState.sort === "name-asc") {
      list.sort(function (a, b) {
        return a.name.localeCompare(b.name);
      });
    }

    return list;
  }

  function renderTabs() {
    var tabs = $("#menu-tabs");
    if (!tabs) return;

    var counts = {};
    MENU.forEach(function (dish) {
      counts[dish.category] = (counts[dish.category] || 0) + 1;
    });

    var html =
      '<button class="tab is-active" type="button" data-cat="all" aria-pressed="true">All dishes <span>' +
      MENU.length +
      "</span></button>";

    html += MENU_CATEGORIES.map(function (cat) {
      return (
        '<button class="tab" type="button" data-cat="' +
        cat.id +
        '" aria-pressed="false">' +
        escapeHTML(cat.label) +
        " <span>" +
        (counts[cat.id] || 0) +
        "</span></button>"
      );
    }).join("");

    tabs.innerHTML = html;

    tabs.addEventListener("click", function (event) {
      var tab = event.target.closest("[data-cat]");
      if (!tab) return;
      menuState.cat = tab.getAttribute("data-cat");
      $$(".tab", tabs).forEach(function (el) {
        el.classList.toggle("is-active", el === tab);
        el.setAttribute("aria-pressed", String(el === tab));
      });
      renderMenu();
    });
  }

  function renderMenu() {
    var grid = $("#menu-grid");
    if (!grid) return;

    var dishes = visibleDishes();
    var count = $("#menu-count");

    if (count) {
      count.textContent =
        dishes.length === MENU.length
          ? "All " + MENU.length + " dishes"
          : "Showing " + dishes.length + " of " + MENU.length + " dishes";
    }

    if (!dishes.length) {
      grid.innerHTML =
        '<div class="menu-empty">' +
        '<span class="menu-empty__icon"><i data-lucide="search-x"></i></span>' +
        "<h3>No dishes match that</h3>" +
        "<p>Try a different search, or clear your filters to see the full menu.</p>" +
        '<button class="btn btn--ghost btn--sm" type="button" data-clear-filters>Clear filters</button>' +
        "</div>";
      refreshIcons();
      return;
    }

    grid.innerHTML = dishes.map(dishCardHTML).join("");
    refreshIcons();
  }

  function bindMenuControls() {
    var search = $("#menu-search");
    var clearSearch = $("#menu-search-clear");
    var veg = $("#menu-veg");
    var sort = $("#menu-sort");
    var grid = $("#menu-grid");

    if (search) {
      search.addEventListener("input", function () {
        if (clearSearch) clearSearch.hidden = !search.value;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
          menuState.q = search.value;
          renderMenu();
        }, 140);
      });
    }

    if (clearSearch) {
      clearSearch.addEventListener("click", function () {
        search.value = "";
        menuState.q = "";
        clearSearch.hidden = true;
        renderMenu();
        search.focus();
      });
    }

    if (veg) {
      veg.addEventListener("change", function () {
        menuState.veg = veg.checked;
        renderMenu();
      });
    }

    if (sort) {
      sort.addEventListener("change", function () {
        menuState.sort = sort.value;
        renderMenu();
      });
    }

    if (!grid) return;

    grid.addEventListener("click", function (event) {
      var add = event.target.closest("[data-add]");
      if (add) {
        Cart.add(add.getAttribute("data-add"));
        showToast("Added to your bag", "shopping-bag");
        bumpBag();
        return;
      }
      var inc = event.target.closest("[data-inc]");
      if (inc) {
        Cart.increment(inc.getAttribute("data-inc"));
        return;
      }
      var dec = event.target.closest("[data-dec]");
      if (dec) {
        Cart.decrement(dec.getAttribute("data-dec"));
        return;
      }
      var clear = event.target.closest("[data-clear-filters]");
      if (clear) {
        menuState = { cat: "all", q: "", veg: false, sort: "recommended" };
        if (search) search.value = "";
        if (clearSearch) clearSearch.hidden = true;
        if (veg) veg.checked = false;
        if (sort) sort.value = "recommended";
        $$("#menu-tabs .tab").forEach(function (tab) {
          var isAll = tab.getAttribute("data-cat") === "all";
          tab.classList.toggle("is-active", isAll);
          tab.setAttribute("aria-pressed", String(isAll));
        });
        renderMenu();
      }
    });

    if (finePointer && !reduceMotion) {
      grid.addEventListener("pointermove", function (event) {
        var card = event.target.closest(".dish-card");
        if (!card) return;
        var rect = card.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width;
        var py = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--ry", ((px - 0.5) * 9).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 9).toFixed(2) + "deg");
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        card.classList.add("is-tilting");
      });

      grid.addEventListener("pointerleave", function () {
        $$(".dish-card", grid).forEach(function (card) {
          card.classList.remove("is-tilting");
          card.style.removeProperty("--rx");
          card.style.removeProperty("--ry");
        });
      });
    }
  }

  function bumpBag() {
    var bagButton = $("[data-open-bag]");
    if (!bagButton) return;
    bagButton.classList.add("is-bumped");
    setTimeout(function () {
      bagButton.classList.remove("is-bumped");
    }, 600);
  }

  /* ------------------------------------------------------- specials carousel */

  var SPECIALS = [
    {
      id: "family-feast",
      kicker: "The weekend table",
      includes: [
        "Kacchi biryani for four",
        "Bengali chicken roast",
        "Borhani and salad",
        "Clay-pot firni",
      ],
    },
    {
      id: "tandoori-platter",
      kicker: "Straight off the coals",
      includes: [
        "Hand-minced seekh kebab",
        "Charred chicken tikka",
        "Tandoori naan",
        "Mint chutney and salad",
      ],
    },
    {
      id: "butter-chicken-naan",
      kicker: "The weeknight favourite",
      includes: [
        "Butter chicken for two",
        "Two garlic-butter naan",
        "Cucumber raita",
        "Something sweet to finish",
      ],
    },
  ];

  var specialIndex = 0;
  var specialTimer = null;

  function renderSpecials() {
    var track = $("#specials-track");
    if (!track) return;

    track.innerHTML = SPECIALS.map(function (special) {
      var dish = findDish(special.id);
      if (!dish) return "";
      return (
        '<article class="special-card" data-pos="0" aria-hidden="false">' +
        '<div class="special-card__media">' +
        '<img src="' +
        dish.image +
        '" alt="' +
        escapeHTML(dish.name) +
        '" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-dish.svg\'">' +
        '<span class="special-card__tag">' +
        escapeHTML(special.kicker) +
        "</span>" +
        "</div>" +
        '<div class="special-card__body">' +
        '<p class="special-card__serves">' +
        escapeHTML(dish.serves || "Chef’s combo") +
        "</p>" +
        "<h3>" +
        escapeHTML(dish.name) +
        "</h3>" +
        '<p class="special-card__desc">' +
        escapeHTML(dish.description) +
        "</p>" +
        '<ul class="special-card__includes">' +
        special.includes
          .map(function (item) {
            return (
              '<li><i data-lucide="check"></i>' + escapeHTML(item) + "</li>"
            );
          })
          .join("") +
        "</ul>" +
        '<div class="special-card__foot">' +
        '<div class="special-card__price">' +
        (dish.oldPrice
          ? '<s>' + money(dish.oldPrice) + "</s>"
          : "") +
        "<strong>" +
        money(dish.price) +
        "</strong>" +
        "</div>" +
        '<div class="special-card__actions" data-actions="' +
        dish.id +
        '">' +
        actionsHTML(dish.id) +
        "</div>" +
        "</div>" +
        "</div>" +
        "</article>"
      );
    }).join("");

    var dots = $("#specials-dots");
    if (dots) {
      dots.innerHTML = SPECIALS.map(function (_, index) {
        return (
          '<button type="button" class="dot" data-special-dot="' +
          index +
          '" aria-label="Show combo ' +
          (index + 1) +
          '"></button>'
        );
      }).join("");
    }

    paintSpecials();
    refreshIcons();
  }

  function paintSpecials() {
    var track = $("#specials-track");
    if (!track) return;
    var cards = $$(".special-card", track);
    var total = cards.length;

    cards.forEach(function (card, index) {
      var pos = index - specialIndex;
      if (pos > Math.floor(total / 2)) pos -= total;
      if (pos < -Math.floor(total / 2)) pos += total;
      card.setAttribute("data-pos", String(Math.max(-1, Math.min(1, pos))));
      card.setAttribute(
        "aria-hidden",
        String(pos !== 0)
      );
      var actions = card.querySelector("[data-actions]");
      if (actions) actions.style.visibility = pos === 0 ? "visible" : "hidden";
    });

    $$("[data-special-dot]").forEach(function (dot) {
      dot.classList.toggle(
        "is-active",
        Number(dot.getAttribute("data-special-dot")) === specialIndex
      );
    });
  }

  function stepSpecials(direction) {
    specialIndex =
      (specialIndex + direction + SPECIALS.length) % SPECIALS.length;
    paintSpecials();
  }

  function initSpecials() {
    var track = $("#specials-track");
    if (!track) return;

    renderSpecials();

    $("#special-prev") &&
      $("#special-prev").addEventListener("click", function () {
        stepSpecials(-1);
      });
    $("#special-next") &&
      $("#special-next").addEventListener("click", function () {
        stepSpecials(1);
      });

    var dots = $("#specials-dots");
    if (dots) {
      dots.addEventListener("click", function (event) {
        var dot = event.target.closest("[data-special-dot]");
        if (!dot) return;
        specialIndex = Number(dot.getAttribute("data-special-dot"));
        paintSpecials();
      });
    }

    track.addEventListener("click", function (event) {
      var add = event.target.closest("[data-add]");
      if (add) {
        Cart.add(add.getAttribute("data-add"));
        showToast("Added to your bag", "shopping-bag");
        bumpBag();
        return;
      }
      var inc = event.target.closest("[data-inc]");
      if (inc) return Cart.increment(inc.getAttribute("data-inc"));
      var dec = event.target.closest("[data-dec]");
      if (dec) return Cart.decrement(dec.getAttribute("data-dec"));
    });

    if (!reduceMotion) {
      var section = $("#specials");
      function start() {
        stop();
        specialTimer = setInterval(function () {
          if (!document.hidden) stepSpecials(1);
        }, 7000);
      }
      function stop() {
        clearInterval(specialTimer);
        specialTimer = null;
      }
      if (section) {
        section.addEventListener("pointerenter", stop);
        section.addEventListener("pointerleave", start);
        section.addEventListener("focusin", stop);
        section.addEventListener("focusout", start);
      }
      start();
    }
  }

  /* ----------------------------------------------------------------- gallery */

  function initGallery() {
    var dialog = $("#lightbox");
    var grid = $("#gallery-grid");
    if (!dialog || !grid) return;

    var items = $$(".gallery__item", grid);
    var image = $("#lightbox-img");
    var caption = $("#lightbox-caption");
    var counter = $("#lightbox-counter");
    var current = 0;

    if (image) {
      image.addEventListener("error", function () {
        image.src = "/assets/img/fallback-dish.svg";
      });
    }

    function paint() {
      var item = items[current];
      if (!item) return;
      var full = item.getAttribute("data-full");
      image.src = full;
      image.alt = item.getAttribute("data-alt") || "";
      if (caption) {
        caption.textContent = item.getAttribute("data-caption") || "";
      }
      if (counter) {
        counter.textContent = current + 1 + " / " + items.length;
      }
    }

    function openAt(index) {
      current = index;
      paint();
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      document.body.classList.add("no-scroll");
    }

    function close() {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
      document.body.classList.remove("no-scroll");
    }

    grid.addEventListener("click", function (event) {
      var item = event.target.closest(".gallery__item");
      if (!item) return;
      openAt(items.indexOf(item));
    });

    $("#lightbox-close").addEventListener("click", close);
    $("#lightbox-prev").addEventListener("click", function () {
      current = (current - 1 + items.length) % items.length;
      paint();
    });
    $("#lightbox-next").addEventListener("click", function () {
      current = (current + 1) % items.length;
      paint();
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) close();
    });

    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        current = (current - 1 + items.length) % items.length;
        paint();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        current = (current + 1) % items.length;
        paint();
      }
    });

    dialog.addEventListener("close", function () {
      document.body.classList.remove("no-scroll");
    });
  }

  /* ----------------------------------------------------------------- reviews */

  var REVIEWS = [
    {
      quote:
        "The kacchi is the real thing — mutton falling apart under saffron rice. It arrived hot, sealed, and smelling like a wedding kitchen.",
      name: "Nusrat Jahan",
      meta: "Gulshan · Regular since 2021",
      stars: 5,
    },
    {
      quote:
        "We ordered the family feast for Eid. Four adults, one very happy table, and the firni in clay pots was the first thing to disappear.",
      name: "Rafiul Hasan",
      meta: "Banani · Family feast",
      stars: 5,
    },
    {
      quote:
        "I am fussy about shorshe ilish. This tasted like my grandmother's — sharp mustard, no shortcuts, proper hilsa. Ordered twice in one week.",
      name: "Ayesha Rahman",
      meta: "Dhanmondi · Shorshe ilish",
      stars: 5,
    },
    {
      quote:
        "The booking was confirmed on WhatsApp in minutes and the corner table was ready when we walked in. Rare attention to detail in Dhaka.",
      name: "Tanvir Ahmed",
      meta: "Table for two · Friday night",
      stars: 4,
    },
    {
      quote:
        "Late-night order after a shift: wings, loaded fries and borhani. Thirty-two minutes from message to my door. Everything still crisp.",
      name: "Sadia Islam",
      meta: "Mohakhali · Late-night order",
      stars: 5,
    },
  ];

  var reviewIndex = 0;
  var reviewTimer = null;

  function initReviews() {
    var card = $("#review-card");
    if (!card) return;

    var quote = $("#review-quote");
    var name = $("#review-name");
    var meta = $("#review-meta");
    var stars = $("#review-stars");
    var avatar = $("#review-avatar");
    var dots = $("#review-dots");

    dots.innerHTML = REVIEWS.map(function (_, index) {
      return (
        '<button type="button" class="dot" data-review-dot="' +
        index +
        '" aria-label="Show review ' +
        (index + 1) +
        '"></button>'
      );
    }).join("");

    function paint(animate) {
      var review = REVIEWS[reviewIndex];

      function apply() {
        quote.textContent = "“" + review.quote + "”";
        name.textContent = review.name;
        meta.textContent = review.meta;
        avatar.textContent = review.name
          .split(" ")
          .map(function (word) {
            return word.charAt(0);
          })
          .join("")
          .slice(0, 2);
        stars.innerHTML = Array.from({ length: 5 })
          .map(function (_, index) {
            return (
              '<i data-lucide="star" class="' +
              (index < review.stars ? "is-filled" : "") +
              '"></i>'
            );
          })
          .join("");
        stars.setAttribute("aria-label", review.stars + " out of 5 stars");
        $$("[data-review-dot]", dots).forEach(function (dot, index) {
          var active = index === reviewIndex;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-pressed", String(active));
        });
        refreshIcons();
        card.classList.remove("is-swapping");
      }

      if (animate && !reduceMotion) {
        card.classList.add("is-swapping");
        setTimeout(apply, 180);
      } else {
        apply();
      }
    }

    function go(direction) {
      reviewIndex = (reviewIndex + direction + REVIEWS.length) % REVIEWS.length;
      paint(true);
      restart();
    }

    $("#review-prev").addEventListener("click", function () {
      go(-1);
    });
    $("#review-next").addEventListener("click", function () {
      go(1);
    });

    dots.addEventListener("click", function (event) {
      var dot = event.target.closest("[data-review-dot]");
      if (!dot) return;
      reviewIndex = Number(dot.getAttribute("data-review-dot"));
      paint(true);
      restart();
    });

    function restart() {
      if (reduceMotion) return;
      clearInterval(reviewTimer);
      reviewTimer = setInterval(function () {
        if (!document.hidden) {
          reviewIndex = (reviewIndex + 1) % REVIEWS.length;
          paint(true);
        }
      }, 7000);
    }

    var section = $("#reviews");
    if (section) {
      section.addEventListener("pointerenter", function () {
        clearInterval(reviewTimer);
      });
      section.addEventListener("pointerleave", restart);
    }

    paint(false);
    restart();
  }

  /* ----------------------------------------------------------------- booking */

  var PHONE_RE = /^01[3-9]\d{8}$/;

  function fieldError(input, message) {
    var field = input.closest(".field");
    if (!field) return;
    var error = field.querySelector(".field__error");
    field.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateBooking() {
    var form = $("#booking-form");
    var name = form.elements.name;
    var phone = form.elements.phone;
    var date = form.elements.date;
    var time = form.elements.time;
    var guests = form.elements.guests;

    var errors = [];

    if (name.value.trim().length < 2) {
      fieldError(name, "Please tell us your name.");
      errors.push(name);
    } else fieldError(name, "");

    if (!PHONE_RE.test(phone.value.trim())) {
      fieldError(phone, "Enter a valid Bangladeshi number, e.g. 01712345678.");
      errors.push(phone);
    } else fieldError(phone, "");

    if (!date.value) {
      fieldError(date, "Pick a date.");
      errors.push(date);
    } else if (date.value < todaysISO()) {
      fieldError(date, "That date has already passed.");
      errors.push(date);
    } else fieldError(date, "");

    if (!time.value) {
      fieldError(time, "Pick a time.");
      errors.push(time);
    } else fieldError(time, "");

    if (!guests.value) {
      fieldError(guests, "How many guests?");
      errors.push(guests);
    } else fieldError(guests, "");

    return errors;
  }

  function initBooking() {
    var form = $("#booking-form");
    if (!form) return;

    var dateInput = form.elements.date;
    dateInput.min = todaysISO();

    form.addEventListener("input", function (event) {
      if (event.target.closest(".field.is-invalid")) {
        fieldError(event.target, "");
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var errors = validateBooking();

      if (errors.length) {
        errors[0].focus();
        showToast("Please check the highlighted fields", "alert-circle");
        return;
      }

      var dateValue = form.elements.date.value;
      var niceDate = new Date(dateValue + "T00:00:00").toLocaleDateString(
        "en-GB",
        { weekday: "short", day: "numeric", month: "short", year: "numeric" }
      );

      var message = [
        "🪑 TABLE BOOKING REQUEST",
        "",
        "👤 Name: " + form.elements.name.value.trim(),
        "📞 Phone: " + form.elements.phone.value.trim(),
        "📅 Date: " + niceDate,
        "⏰ Time: " + prettyTime(form.elements.time.value),
        "👥 Guests: " + form.elements.guests.value,
        "📝 Note: " + (form.elements.note.value.trim() || "—"),
        "",
        "Sent from the " + CONFIG.brandName + " website.",
      ].join("\n");

      window.open(waLink(message), "_blank", "noopener");

      var success = $("#booking-success");
      if (success) {
        success.hidden = false;
      }
      showToast("Opening WhatsApp — press send to confirm", "message-circle");
    });
  }

  /* --------------------------------------------------------------- reveal */

  function initReveal() {
    var nodes = $$("[data-reveal]");
    if (!nodes.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach(function (node) {
        node.classList.add("is-in");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    nodes.forEach(function (node, index) {
      node.style.transitionDelay = (index % 4) * 60 + "ms";
      observer.observe(node);
    });
  }

  /* ---------------------------------------------------------------- hero video */

  function initHeroVideo() {
    var wrap = $("#hero-video");
    if (!wrap) return;
    var video = wrap.querySelector("video");
    if (!video) return;

    var connection = navigator.connection || navigator.mozConnection;
    if (reduceMotion || (connection && connection.saveData)) {
      wrap.remove();
      return;
    }

    wrap.classList.add("is-on");
    video.addEventListener("error", function () {
      wrap.remove();
    });

    $$("source", video).forEach(function (source) {
      source.addEventListener("error", function () {
        wrap.remove();
      });
    });

    var playing = video.play();
    if (playing && typeof playing.catch === "function") {
      playing.catch(function () {
        /* Browser blocked autoplay — the poster stays visible. */
      });
    }
  }

  /* -------------------------------------------------------------- misc UI */

  function initBackToTop() {
    var button = $("#to-top");
    if (!button) return;

    function onScroll() {
      button.classList.toggle("is-visible", window.scrollY > 700);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  function initInfoDialog() {
    var dialog = $("#info-dialog");
    if (!dialog) return;

    var title = $("#info-title");
    var body = $("#info-body");

    var content = {
      delivery: {
        title: "Delivery information",
        body:
          "<p>We deliver across Dhaka in 30–45 minutes and nationwide within 24 hours for non-perishable items.</p>" +
          "<ul><li>Inside Dhaka — " +
          money(CONFIG.delivery.insideDhaka) +
          "</li><li>Outside Dhaka — " +
          money(CONFIG.delivery.outsideDhaka) +
          "</li><li>Cash on delivery; bKash or Nagad on request.</li><li>Orders are confirmed manually on WhatsApp before the kitchen starts.</li></ul>",
      },
      refund: {
        title: "Refund & cancellation",
        body:
          "<p>You can cancel free of charge any time before we confirm your order on WhatsApp.</p>" +
          "<ul><li>Once the kitchen has started, cancellation may not be possible.</li><li>If something arrives wrong or cold, message us within 30 minutes with a photo and we will replace it or refund the item.</li><li>Refunds are processed via bKash or Nagad within 3 working days.</li></ul>",
      },
      privacy: {
        title: "Privacy",
        body:
          "<p>We only use your name, phone number and address to prepare and deliver your order. Address details are saved in your own browser — never on a server — and can be cleared from the checkout page at any time.</p>" +
          "<p>Orders are sent through WhatsApp and are subject to WhatsApp's own privacy terms.</p>",
      },
    };

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-policy]");
      if (!trigger) return;
      event.preventDefault();
      var entry = content[trigger.getAttribute("data-policy")];
      if (!entry) return;
      title.textContent = entry.title;
      body.innerHTML = entry.body;
      dialog.showModal();
    });

    $("#info-close").addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  function initYear() {
    $$("[data-year]").forEach(function (node) {
      node.textContent = new Date().getFullYear();
    });
  }

  /* ------------------------------------------------------------------- boot */

  document.addEventListener("DOMContentLoaded", function () {
    initOpenBadge();
    initNavigation();
    initHeroParallax();
    initHeroVideo();
    renderTabs();
    renderMenu();
    bindMenuControls();
    initSpecials();
    initGallery();
    initReviews();
    initBooking();
    initReveal();
    initBackToTop();
    initInfoDialog();
    initYear();

    document.addEventListener("cart:change", syncQuantities);
    syncQuantities();
  });
})();
