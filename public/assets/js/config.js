/* ==========================================================================
   DASTARKHAN — SITE CONFIG
   --------------------------------------------------------------------------
   This is the ONLY file the restaurant owner needs to touch for business
   details. Everything else (menu, cart, checkout) reads from here.

   • whatsappNumber : international format, digits only. No "+", spaces or dashes.
   • delivery       : charge in BDT for each zone.
   • hours          : 24-hour clock, "HH:MM". Overnight hours (e.g. 18:00 → 02:00)
                      are supported.
   • storageKeys    : localStorage keys used by the cart and saved address.
   ========================================================================== */

const CONFIG = {
  brandName: "Dastarkhan",
  brandTagline: "Kitchen & Grill",
  brandInitials: "DK",

  // WhatsApp — all orders and bookings are sent here.
  whatsappNumber: "8801817807594",
  phoneDisplay: "+880 1817 807594",
  email: "hello@dastarkhan.com.bd",
  address: "House 27, Road 11, Banani, Dhaka 1213",
  mapEmbed:
    "https://www.google.com/maps?q=Banani%2C%20Dhaka%2C%20Bangladesh&output=embed",
  directionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Banani%2C+Dhaka%2C+Bangladesh",

  currency: "৳",
  delivery: {
    insideDhaka: 70,
    outsideDhaka: 150,
  },
  minOrder: 0,

  hours: {
    open: "11:00",
    close: "23:00",
    // The badge uses this timezone, so it stays correct for visitors abroad.
    timezone: "Asia/Dhaka",
  },

  // Prefix used on the order reference shown after checkout, e.g. DK-8F2A1C.
  orderPrefix: "DK",

  storageKeys: {
    cart: "rs_cart",
    address: "rs_address",
  },

  social: {
    facebook: "#",
    instagram: "#",
    youtube: "#",
    tiktok: "#",
  },

  lastOrderNote: "30 minutes before closing",
};
