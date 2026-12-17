/* ==========================================================================
   DASTARKHAN — CHECKOUT
   --------------------------------------------------------------------------
   Reads the bag from Cart, validates the delivery form, calculates delivery
   from CONFIG, remembers the address locally, and hands the finished order
   to WhatsApp. No payment is taken and no backend is involved.
   ========================================================================== */

(function () {
  "use strict";

  var PHONE_RE = /^01[3-9]\d{8}$/;
  var completed = false;

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  var $$ = function (selector, root) {
    return Array.prototype.slice.call(
      (root || document).querySelectorAll(selector)
    );
  };

  /* ------------------------------------------------------------- helpers */

  function zoneChoice() {
    var checked = $('input[name="zone"]:checked');
    return checked ? checked.value : "inside";
  }

  function deliveryCharge() {
    return zoneChoice() === "outside"
      ? CONFIG.delivery.outsideDhaka
      : CONFIG.delivery.insideDhaka;
  }

  function zoneLabel() {
    return zoneChoice() === "outside" ? "Outside Dhaka" : "Inside Dhaka";
  }

  function fieldError(input, message) {
    var field = input.closest(".field");
    if (!field) return;
    var error = field.querySelector(".field__error");
    field.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function clearFormErrors(form) {
    $$(".field", form).forEach(function (field) {
      field.classList.remove("is-invalid");
      var error = field.querySelector(".field__error");
      if (error) error.textContent = "";
    });
    $$("[aria-invalid]", form).forEach(function (input) {
      input.setAttribute("aria-invalid", "false");
    });
  }

  /* ---------------------------------------------------------- saved address */

  function readSavedAddress() {
    try {
      var raw = localStorage.getItem(CONFIG.storageKeys.address);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      return data;
    } catch (error) {
      return null;
    }
  }

  function saveAddress(data) {
    try {
      localStorage.setItem(CONFIG.storageKeys.address, JSON.stringify(data));
    } catch (error) {
      /* Private mode / storage full — not fatal. */
    }
  }

  function clearSavedAddress() {
    try {
      localStorage.removeItem(CONFIG.storageKeys.address);
    } catch (error) {
      /* ignore */
    }
  }

  /* --------------------------------------------------------------- summary */

  function renderSummary() {
    var form = $("#order-form");
    var emptyState = $("#checkout-empty");
    var layout = $("#checkout-layout");

    if (!form) return;

    var lines = Cart.detailed();
    var hasItems = lines.length > 0;

    if (emptyState) emptyState.hidden = hasItems || completed;
    if (layout) layout.hidden = !hasItems || completed;

    var list = $("#summary-items");
    if (list) {
      list.innerHTML = lines.length
        ? lines
            .map(function (line) {
              var dish = line.dish;
              return (
                '<article class="summary-line" data-id="' +
                dish.id +
                '">' +
                '<img src="' +
                dish.image +
                '" alt="' +
                escapeHTML(dish.name) +
                '" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-dish.svg\'">' +
                '<div class="summary-line__body">' +
                '<div class="summary-line__top">' +
                "<h3>" +
                escapeHTML(dish.name) +
                "</h3>" +
                '<span class="summary-line__total">' +
                money(line.lineTotal) +
                "</span>" +
                "</div>" +
                '<div class="summary-line__meta">' +
                '<span class="summary-line__unit">' +
                money(dish.price) +
                " each</span>" +
                '<div class="stepper stepper--sm">' +
                '<button type="button" data-co-dec="' +
                dish.id +
                '" aria-label="Decrease ' +
                escapeHTML(dish.name) +
                '"><i data-lucide="minus"></i></button>' +
                '<span aria-live="polite">' +
                line.qty +
                "</span>" +
                '<button type="button" data-co-inc="' +
                dish.id +
                '" aria-label="Increase ' +
                escapeHTML(dish.name) +
                '"><i data-lucide="plus"></i></button>' +
                "</div>" +
                "</div>" +
                (line.note
                  ? '<p class="summary-line__note"><i data-lucide="pencil"></i>' +
                    escapeHTML(line.note) +
                    "</p>"
                  : "") +
                "</div>" +
                "</article>"
              );
            })
            .join("")
        : '<p class="summary-empty">Your bag is empty — add a dish from the menu.</p>';
    }

    var subtotal = Cart.subtotal();
    var delivery = hasItems ? deliveryCharge() : 0;
    var total = subtotal + delivery;
    var belowMin = subtotal > 0 && subtotal < CONFIG.minOrder;

    $("#sum-subtotal").textContent = money(subtotal);
    $("#sum-delivery").textContent = hasItems ? money(delivery) : money(0);
    $("#sum-total").textContent = money(total);

    var deliveryLabel = $("#sum-delivery-zone");
    if (deliveryLabel) deliveryLabel.textContent = zoneLabel();

    var confirm = $("#confirm-btn");
    if (confirm) {
      confirm.disabled = !hasItems || belowMin;
      confirm.innerHTML =
        '<i data-lucide="message-circle"></i>' +
        "<span>Confirm order on WhatsApp</span>" +
        "<strong>" +
        money(total) +
        "</strong>";
    }

    var minNote = $("#min-order-note");
    if (minNote) {
      minNote.hidden = !belowMin;
      if (belowMin) {
        minNote.textContent =
          "Minimum order is " +
          money(CONFIG.minOrder) +
          " — add " +
          money(CONFIG.minOrder - subtotal) +
          " more to continue.";
      }
    }

    refreshIcons();
  }

  /* ---------------------------------------------------------- address form */

  function fillAddress(data) {
    var form = $("#order-form");
    if (!form || !data) return;

    ["name", "phone", "area", "address", "landmark"].forEach(function (key) {
      if (form.elements[key] && typeof data[key] === "string") {
        form.elements[key].value = data[key];
      }
    });

    if (data.zone === "outside") {
      var outside = $('input[name="zone"][value="outside"]');
      if (outside) outside.checked = true;
    } else {
      var inside = $('input[name="zone"][value="inside"]');
      if (inside) inside.checked = true;
    }
  }

  function setSavedBanner(visible) {
    var banner = $("#saved-address");
    if (banner) banner.hidden = !visible;
  }

  function collectAddress() {
    var form = $("#order-form");
    return {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      area: form.elements.area.value.trim(),
      address: form.elements.address.value.trim(),
      landmark: form.elements.landmark.value.trim(),
      zone: zoneChoice(),
    };
  }

  function initSavedAddress() {
    var form = $("#order-form");
    if (!form) return;

    var saved = readSavedAddress();
    if (saved && saved.name) {
      fillAddress(saved);
      setSavedBanner(true);
    }

    var clear = $("#clear-address");
    if (clear) {
      clear.addEventListener("click", function () {
        clearSavedAddress();
        setSavedBanner(false);
        clearFormErrors(form);
        form.reset();
        var inside = $('input[name="zone"][value="inside"]');
        if (inside) inside.checked = true;
        form.elements.name.focus();
        renderSummary();
        showToast("Saved address cleared", "trash-2");
      });
    }

    var edit = $("#edit-address");
    if (edit) {
      edit.addEventListener("click", function () {
        form.elements.name.focus();
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function validate() {
    var form = $("#order-form");
    var errors = [];
    var name = form.elements.name;
    var phone = form.elements.phone;
    var area = form.elements.area;
    var address = form.elements.address;

    if (name.value.trim().length < 2) {
      fieldError(name, "Please enter your full name.");
      errors.push(name);
    } else fieldError(name, "");

    if (!PHONE_RE.test(phone.value.trim())) {
      fieldError(phone, "Enter a valid number, e.g. 01712345678.");
      errors.push(phone);
    } else fieldError(phone, "");

    if (area.value.trim().length < 2) {
      fieldError(area, "Which area or district are we delivering to?");
      errors.push(area);
    } else fieldError(area, "");

    if (address.value.trim().length < 10) {
      fieldError(address, "Add a little more detail — house, road, floor.");
      errors.push(address);
    } else fieldError(address, "");

    return errors;
  }

  /* ---------------------------------------------------------------- message */

  function buildOrderMessage(lines, address, subtotal, delivery) {
    var form = $("#order-form");
    var note = form.elements.note.value.trim();

    var items = lines
      .map(function (line, index) {
        return (
          index +
          1 +
          ". " +
          line.dish.name +
          " x " +
          line.qty +
          " = " +
          money(line.lineTotal) +
          (line.note ? " (" + line.note + ")" : "")
        );
      })
      .join("\n");

    var fullAddress =
      address.address +
      ", " +
      address.area +
      (address.landmark ? " (" + address.landmark + ")" : "");

    var stamp = new Date().toLocaleString("en-US", {
      timeZone: (CONFIG.hours && CONFIG.hours.timezone) || "Asia/Dhaka",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    return [
      "🍽️ NEW FOOD ORDER",
      "",
      "👤 Name: " + address.name,
      "📞 Phone: " + address.phone,
      "📍 Address: " + fullAddress,
      "🚚 Zone: " + zoneLabel(),
      "📝 Note: " + (note || "—"),
      "",
      "📦 Items:",
      items,
      "",
      "Subtotal: " + money(subtotal),
      "Delivery: " + money(delivery),
      "TOTAL: " + money(subtotal + delivery),
      "Payment: Cash on Delivery",
      "",
      "Order time: " + stamp,
    ].join("\n");
  }

  function showSuccess(total, address, waHref) {
    completed = true;

    var layout = $("#checkout-layout");
    if (layout) layout.hidden = true;

    var empty = $("#checkout-empty");
    if (empty) empty.hidden = true;

    var success = $("#checkout-success");
    if (!success) return;

    var ref =
      (CONFIG.orderPrefix || "DK") +
      "-" +
      Date.now().toString(36).slice(-6).toUpperCase();

    $("#success-ref").textContent = ref;
    $("#success-total").textContent = money(total);
    $("#success-address").textContent =
      address.address +
      ", " +
      address.area +
      (address.landmark ? " · " + address.landmark : "");

    var fallback = $("#success-wa");
    if (fallback) fallback.href = waHref;

    success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "center" });
    refreshIcons();
  }

  /* ------------------------------------------------------------------ wire */

  document.addEventListener("DOMContentLoaded", function () {
    var form = $("#order-form");
    if (!form) return;

    initSavedAddress();
    renderSummary();

    form.addEventListener("change", function (event) {
      if (event.target.name === "zone") renderSummary();
    });

    form.addEventListener("input", function (event) {
      if (event.target.closest(".field.is-invalid")) {
        fieldError(event.target, "");
      }
    });

    form.addEventListener("blur", function (event) {
      var input = event.target;
      if (!input.matches("input, textarea")) return;

      if (input.name === "name" && input.value.trim() && input.value.trim().length < 2) {
        fieldError(input, "Please enter your full name.");
      }
      if (input.name === "phone" && input.value.trim() && !PHONE_RE.test(input.value.trim())) {
        fieldError(input, "Enter a valid number, e.g. 01712345678.");
      }
      if (input.name === "area" && input.value.trim() && input.value.trim().length < 2) {
        fieldError(input, "Which area or district are we delivering to?");
      }
      if (input.name === "address" && input.value.trim() && input.value.trim().length < 10) {
        fieldError(input, "Add a little more detail — house, road, floor.");
      }
    }, true);

    var items = $("#summary-items");
    if (items) {
      items.addEventListener("click", function (event) {
        var inc = event.target.closest("[data-co-inc]");
        if (inc) return Cart.increment(inc.getAttribute("data-co-inc"));
        var dec = event.target.closest("[data-co-dec]");
        if (dec) return Cart.decrement(dec.getAttribute("data-co-dec"));
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (completed) return;

      var errors = validate();
      if (errors.length) {
        errors[0].focus();
        errors[0].scrollIntoView({ behavior: "smooth", block: "center" });
        showToast("Please check the highlighted fields", "alert-circle");
        return;
      }

      var lines = Cart.detailed();
      if (!lines.length) {
        showToast("Your bag is empty", "shopping-bag");
        return;
      }

      var subtotal = Cart.subtotal();
      if (subtotal < CONFIG.minOrder) {
        showToast(
          "Minimum order is " + money(CONFIG.minOrder),
          "alert-circle"
        );
        return;
      }

      var address = collectAddress();
      var delivery = deliveryCharge();
      var total = subtotal + delivery;
      var message = buildOrderMessage(lines, address, subtotal, delivery);
      var href = waLink(message);

      saveAddress(address);
      window.open(href, "_blank", "noopener");

      completed = true;
      Cart.clear();
      showSuccess(total, address, href);
      showToast("Order sent — confirm it in WhatsApp", "check");
    });

    document.addEventListener("cart:change", function () {
      if (completed) return;
      renderSummary();
    });

    $$("[data-year]").forEach(function (node) {
      node.textContent = new Date().getFullYear();
    });

    refreshIcons();
  });
})();
