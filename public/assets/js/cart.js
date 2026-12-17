/* ==========================================================================
   DASTARKHAN — CART ("BAG") + SHARED HELPERS
   --------------------------------------------------------------------------
   Cart state lives in localStorage under CONFIG.storageKeys.cart.
   Stored shape: [{ id: "kacchi-biryani", qty: 2, note: "less spicy" }]

   Also builds the slide-in bag drawer and the floating toast used on both
   pages, so index.html and checkout.html stay in sync automatically.
   ========================================================================== */

/* ------------------------------------------------------------- utilities */

function money(amount) {
  return CONFIG.currency + Number(amount || 0).toLocaleString("en-US");
}

function escapeHTML(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function findDish(id) {
  return MENU.find(function (dish) {
    return dish.id === id;
  });
}

function waLink(message) {
  var number = String(CONFIG.whatsappNumber).replace(/\D/g, "");
  return (
    "https://wa.me/" + number + "?text=" + encodeURIComponent(message || "")
  );
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function prettyTime(value) {
  var parts = String(value || "").split(":");
  if (parts.length < 2) return value || "";
  var hours = parseInt(parts[0], 10);
  var suffix = hours >= 12 ? "PM" : "AM";
  return (hours % 12 || 12) + ":" + parts[1] + " " + suffix;
}

/* Fills every [data-config] / [data-wa-message] placeholder from CONFIG so
   business details live in exactly one file. */
function hydrateConfig() {
  function valueAt(path) {
    return String(path)
      .split(".")
      .reduce(function (value, key) {
        return value == null ? undefined : value[key];
      }, CONFIG);
  }

  document.querySelectorAll("[data-config]").forEach(function (el) {
    var value = valueAt(el.getAttribute("data-config"));
    if (value == null) return;
    var attr = el.getAttribute("data-config-attr");
    if (attr) el.setAttribute(attr, value);
    else el.textContent = value;
  });

  document.querySelectorAll("[data-config-href]").forEach(function (el) {
    var template = el.getAttribute("data-config-href");
    el.setAttribute(
      "href",
      template.replace(/\{([\w.]+)\}/g, function (_, key) {
        var value = valueAt(key);
        return value == null ? "" : value;
      })
    );
  });

  document.querySelectorAll("[data-wa-message]").forEach(function (el) {
    el.setAttribute("href", waLink(el.getAttribute("data-wa-message")));
  });

  document.querySelectorAll("[data-config-money]").forEach(function (el) {
    var value = valueAt(el.getAttribute("data-config-money"));
    if (value != null) el.textContent = money(value);
  });

  document.querySelectorAll("[data-hours-range]").forEach(function (el) {
    el.textContent =
      prettyTime(CONFIG.hours.open) + " – " + prettyTime(CONFIG.hours.close);
  });
}

/* ------------------------------------------------------------------ cart */

const Cart = (function () {
  var items = load();

  function load() {
    try {
      var raw = localStorage.getItem(CONFIG.storageKeys.cart);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (line) {
          return (
            line &&
            typeof line.id === "string" &&
            Number(line.qty) > 0 &&
            Boolean(findDish(line.id))
          );
        })
        .map(function (line) {
          return {
            id: line.id,
            qty: Math.min(99, Math.max(1, parseInt(line.qty, 10) || 1)),
            note: typeof line.note === "string" ? line.note.slice(0, 120) : "",
          };
        });
    } catch (error) {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(CONFIG.storageKeys.cart, JSON.stringify(items));
    } catch (error) {
      /* Storage can be unavailable in private mode — the cart still works
         for this session. */
    }
    renderDrawer();
    updateBadges();
    document.dispatchEvent(
      new CustomEvent("cart:change", { detail: summary() })
    );
  }

  function find(id) {
    return items.find(function (line) {
      return line.id === id;
    });
  }

  function add(id, qty) {
    if (!findDish(id)) return;
    var quantity = Math.max(1, parseInt(qty, 10) || 1);
    var line = find(id);
    if (line) {
      line.qty = Math.min(99, line.qty + quantity);
    } else {
      items.push({ id: id, qty: Math.min(99, quantity), note: "" });
    }
    save();
  }

  function setQty(id, qty) {
    var line = find(id);
    if (!line) return;
    var next = parseInt(qty, 10);
    if (!next || next < 1) {
      remove(id);
      return;
    }
    line.qty = Math.min(99, next);
    save();
  }

  function increment(id) {
    var line = find(id);
    if (line) setQty(id, line.qty + 1);
  }

  function decrement(id) {
    var line = find(id);
    if (line) setQty(id, line.qty - 1);
  }

  function remove(id) {
    items = items.filter(function (line) {
      return line.id !== id;
    });
    save();
  }

  function setNote(id, note) {
    var line = find(id);
    if (!line) return;
    line.note = String(note || "").slice(0, 120);

    /* Persist the note without re-rendering the drawer — a re-render while
       the input is blurred would swallow the click that caused the blur. */
    try {
      localStorage.setItem(CONFIG.storageKeys.cart, JSON.stringify(items));
    } catch (error) {
      /* Storage can be unavailable in private mode. */
    }
    document.dispatchEvent(
      new CustomEvent("cart:change", { detail: summary() })
    );
  }

  function clear() {
    items = [];
    save();
  }

  function qtyOf(id) {
    var line = find(id);
    return line ? line.qty : 0;
  }

  function detailed() {
    return items
      .map(function (line) {
        var dish = findDish(line.id);
        if (!dish) return null;
        return {
          id: line.id,
          qty: line.qty,
          note: line.note,
          dish: dish,
          lineTotal: dish.price * line.qty,
        };
      })
      .filter(Boolean);
  }

  function count() {
    return items.reduce(function (total, line) {
      return total + line.qty;
    }, 0);
  }

  function subtotal() {
    return detailed().reduce(function (total, line) {
      return total + line.lineTotal;
    }, 0);
  }

  function summary() {
    return {
      items: items.slice(),
      detailed: detailed(),
      count: count(),
      subtotal: subtotal(),
    };
  }

  return {
    get items() {
      return items.slice();
    },
    add: add,
    setQty: setQty,
    increment: increment,
    decrement: decrement,
    remove: remove,
    setNote: setNote,
    clear: clear,
    qtyOf: qtyOf,
    detailed: detailed,
    count: count,
    subtotal: subtotal,
    summary: summary,
  };
})();

/* --------------------------------------------------------------- toasting */

var toastTimer = null;

function showToast(message, iconName) {
  var region = document.getElementById("toast-region");
  if (!region) {
    region = document.createElement("div");
    region.id = "toast-region";
    region.className = "toast-region";
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }
  region.innerHTML =
    '<div class="toast">' +
    '<span class="toast__icon"><i data-lucide="' +
    (iconName || "check") +
    '"></i></span>' +
    "<span>" +
    escapeHTML(message) +
    "</span>" +
    "</div>";
  refreshIcons();
  var toast = region.firstElementChild;
  requestAnimationFrame(function () {
    toast.classList.add("is-in");
  });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("is-in");
    setTimeout(function () {
      if (region.firstElementChild === toast) region.innerHTML = "";
    }, 260);
  }, 2600);
}

/* ------------------------------------------------------------ bag drawer */

var drawerBuilt = false;
var lastFocused = null;

function buildDrawer() {
  if (drawerBuilt) return;
  drawerBuilt = true;

  var wrap = document.createElement("div");
  wrap.className = "bag";
  wrap.innerHTML =
    '<div class="bag__overlay" data-bag-close></div>' +
    '<aside class="bag__panel" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title" aria-hidden="true">' +
    '<header class="bag__head">' +
    '<div>' +
    '<p class="bag__eyebrow">Your order</p>' +
    '<h2 id="bag-title">The Bag <span class="bag__count" data-cart-count-label>0</span></h2>' +
    "</div>" +
    '<button class="icon-btn" type="button" data-bag-close aria-label="Close bag"><i data-lucide="x"></i></button>' +
    "</header>" +
    '<div class="bag__body" id="bag-body"></div>' +
    '<footer class="bag__foot" id="bag-foot"></footer>' +
    "</aside>";

  document.body.appendChild(wrap);

  wrap.addEventListener("click", function (event) {
    if (event.target.closest("[data-bag-close]")) {
      closeDrawer();
      return;
    }

    var inc = event.target.closest("[data-cart-inc]");
    if (inc) return Cart.increment(inc.getAttribute("data-cart-inc"));

    var dec = event.target.closest("[data-cart-dec]");
    if (dec) return Cart.decrement(dec.getAttribute("data-cart-dec"));

    var rm = event.target.closest("[data-cart-remove]");
    if (rm) {
      Cart.remove(rm.getAttribute("data-cart-remove"));
      showToast("Removed from your bag", "trash-2");
      return;
    }

    var go = event.target.closest("[data-bag-browse]");
    if (go) {
      closeDrawer();
      if (document.body.dataset.page === "checkout") {
        window.location.href = "/#menu";
      } else {
        var menu = document.getElementById("menu");
        if (menu) menu.scrollIntoView({ behavior: "smooth" });
      }
    }
  });

  wrap.addEventListener("change", function (event) {
    var input = event.target.closest("[data-cart-note]");
    if (input) {
      Cart.setNote(input.getAttribute("data-cart-note"), input.value.trim());
    }
  });

  wrap.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && event.target.matches("[data-cart-note]")) {
      event.target.blur();
    }
  });
}

function openDrawer() {
  if (document.body.dataset.page === "checkout") return;
  buildDrawer();

  var mobileMenu = document.getElementById("mobile-menu");
  if (mobileMenu && mobileMenu.classList.contains("is-open")) {
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    var navToggle = document.getElementById("nav-toggle");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.innerHTML = '<i data-lucide="menu"></i>';
      refreshIcons();
    }
  }

  lastFocused = document.activeElement;
  var bag = document.querySelector(".bag");
  if (!bag) return;
  bag.classList.add("is-open");
  document.body.classList.add("no-scroll");
  var panel = document.getElementById("cart-drawer");
  if (panel) {
    panel.setAttribute("aria-hidden", "false");
    var closeBtn = panel.querySelector("[data-bag-close]");
    if (closeBtn) closeBtn.focus();
  }
}

function closeDrawer() {
  var bag = document.querySelector(".bag");
  if (!bag) return;
  bag.classList.remove("is-open");
  document.body.classList.remove("no-scroll");
  var panel = document.getElementById("cart-drawer");
  if (panel) panel.setAttribute("aria-hidden", "true");
  if (lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus();
  }
}

function renderDrawer() {
  if (document.body.dataset.page === "checkout") {
    updateBadges();
    return;
  }
  buildDrawer();
  var body = document.getElementById("bag-body");
  var foot = document.getElementById("bag-foot");
  if (!body || !foot) return;

  var lines = Cart.detailed();
  var empty = lines.length === 0;

  if (empty) {
    body.innerHTML =
      '<div class="bag__empty">' +
      '<span class="bag__empty-icon"><i data-lucide="shopping-bag"></i></span>' +
      "<h3>Your bag is empty</h3>" +
      "<p>Biryani, kebabs and something sweet — the menu is waiting.</p>" +
      '<button class="btn btn--gold btn--sm" type="button" data-bag-browse>Browse the menu</button>' +
      "</div>";
    foot.innerHTML = "";
    refreshIcons();
    return;
  }

  body.innerHTML = lines
    .map(function (line) {
      var dish = line.dish;
      return (
        '<article class="bag-line" data-id="' +
        dish.id +
        '">' +
        '<img class="bag-line__img" src="' +
        dish.image +
        '" alt="' +
        escapeHTML(dish.name) +
        '" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-dish.svg\'">' +
        '<div class="bag-line__body">' +
        '<div class="bag-line__top">' +
        '<h3 class="bag-line__name">' +
        escapeHTML(dish.name) +
        "</h3>" +
        '<button class="bag-line__remove" type="button" data-cart-remove="' +
        dish.id +
        '" aria-label="Remove ' +
        escapeHTML(dish.name) +
        '"><i data-lucide="x"></i></button>' +
        "</div>" +
        '<div class="bag-line__meta">' +
        "<span>" +
        money(dish.price) +
        "</span>" +
        '<div class="stepper stepper--sm">' +
        '<button type="button" data-cart-dec="' +
        dish.id +
        '" aria-label="Decrease quantity of ' +
        escapeHTML(dish.name) +
        '"><i data-lucide="minus"></i></button>' +
        '<span aria-live="polite">' +
        line.qty +
        "</span>" +
        '<button type="button" data-cart-inc="' +
        dish.id +
        '" aria-label="Increase quantity of ' +
        escapeHTML(dish.name) +
        '"><i data-lucide="plus"></i></button>' +
        "</div>" +
        "</div>" +
        '<label class="bag-line__note">' +
        '<i data-lucide="pencil"></i>' +
        '<input type="text" value="' +
        escapeHTML(line.note) +
        '" data-cart-note="' +
        dish.id +
        '" maxlength="120" placeholder="Add a note (less spicy…)" aria-label="Note for ' +
        escapeHTML(dish.name) +
        '">' +
        "</label>" +
        "</div>" +
        "</article>"
      );
    })
    .join("");

  foot.innerHTML =
    '<div class="bag__row"><span>Subtotal</span><strong>' +
    money(Cart.subtotal()) +
    "</strong></div>" +
    '<p class="bag__hint"><i data-lucide="bike"></i> Delivery is calculated at checkout.</p>' +
    '<a class="btn btn--gold btn--block" href="/checkout">' +
    "Proceed to checkout <i data-lucide=\"arrow-right\"></i></a>" +
    '<button class="bag__continue" type="button" data-bag-browse>Continue shopping</button>';

  refreshIcons();
}

function updateBadges() {
  var count = Cart.count();
  document.querySelectorAll("[data-cart-count]").forEach(function (el) {
    el.textContent = count;
    el.toggleAttribute("hidden", count === 0);
  });
  document.querySelectorAll("[data-cart-count-label]").forEach(function (el) {
    el.textContent = count + (count === 1 ? " item" : " items");
  });
  document.querySelectorAll("[data-open-bag]").forEach(function (el) {
    el.setAttribute(
      "aria-label",
      "Open bag" + (count ? ", " + count + " items" : ", empty")
    );
  });
}

/* ------------------------------------------------------------- wiring up */

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    var bag = document.querySelector(".bag.is-open");
    if (bag) closeDrawer();
  }
});

document.addEventListener("click", function (event) {
  if (event.target.closest("[data-open-bag]")) {
    event.preventDefault();
    openDrawer();
  }
});

document.addEventListener("DOMContentLoaded", function () {
  hydrateConfig();
  renderDrawer();
  updateBadges();
  refreshIcons();
});

document.addEventListener("cart:change", function () {
  updateBadges();
});
