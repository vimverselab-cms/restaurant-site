/* ==========================================================================
   DASTARKHAN — MENU DATA
   --------------------------------------------------------------------------
   Add, remove or edit dishes here. Each dish needs:
     id          unique string (used by the cart — don't reuse an old id)
     name        dish name shown on the card
     category    one of MENU_CATEGORIES ids below
     price       number, in BDT
     image       image URL (local or remote). A branded fallback is shown if
                 the image cannot load.
     description one or two appetising lines
     veg         true / false
     spicy       0 (mild) → 3 (hot)
     badge       optional: "Bestseller" | "New" | "Chef's Pick" | "Combo"
     oldPrice    optional, only for combos — shows a struck-through price
     serves      optional, e.g. "Serves 4"

   Food photography is free-licensed from Unsplash; credits and direct links
   are listed in assets/CREDITS.md. To use your own photos, drop them in
   assets/img/ and set image: "/assets/img/your-photo.jpg".
   ========================================================================== */

const MENU_CATEGORIES = [
  { id: "starters", label: "Starters" },
  { id: "biryani", label: "Biryani & Rice" },
  { id: "mains", label: "Main Course" },
  { id: "fastfood", label: "Fast Food" },
  { id: "combos", label: "Combos" },
  { id: "desserts", label: "Desserts" },
  { id: "drinks", label: "Drinks" },
];

const MENU = [
  /* ---------------------------------------------------------------- STARTERS */
  {
    id: "chicken-samosa",
    name: "Chicken Samosa",
    category: "starters",
    price: 70,
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Golden pastry parcels packed with spiced chicken, served with tamarind chutney.",
    veg: false,
    spicy: 1,
    badge: "Bestseller",
  },
  {
    id: "chicken-tikka",
    name: "Charcoal Chicken Tikka",
    category: "starters",
    price: 260,
    image:
      "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Yogurt-and-chilli marinated chicken, skewered and charred over live coals.",
    veg: false,
    spicy: 2,
    badge: "Chef's Pick",
  },
  {
    id: "seekh-kebab",
    name: "Seekh Kebab",
    category: "starters",
    price: 240,
    image:
      "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Hand-minced chicken seekh with onion, lemon and mint chutney on the side.",
    veg: false,
    spicy: 2,
  },
  {
    id: "chana-chaat",
    name: "Chana Chaat",
    category: "starters",
    price: 140,
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Chickpeas, tomato, cucumber and pomegranate tossed in tamarind and mint.",
    veg: true,
    spicy: 1,
    badge: "New",
  },
  {
    id: "garden-salad",
    name: "Garden Salad",
    category: "starters",
    price: 180,
    image:
      "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Crisp leaves, feta, olives and tomato with a lemon-olive oil dressing.",
    veg: true,
    spicy: 0,
  },

  /* ----------------------------------------------------------- BIRYANI & RICE */
  {
    id: "kacchi-biryani",
    name: "Kacchi Biryani",
    category: "biryani",
    price: 380,
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Aromatic basmati layered with marinated mutton, sealed and slow-cooked on dum.",
    veg: false,
    spicy: 2,
    badge: "Bestseller",
  },
  {
    id: "morog-polao",
    name: "Morog Polao",
    category: "biryani",
    price: 320,
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Fragrant chicken pulao cooked in stock with whole spice, ghee and fried onion.",
    veg: false,
    spicy: 1,
  },
  {
    id: "beef-tehari",
    name: "Beef Tehari",
    category: "biryani",
    price: 280,
    image:
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Dhaka-style tehari — short-grain rice, tender beef and a warm mustard-oil kick.",
    veg: false,
    spicy: 2,
  },
  {
    id: "bengali-rice-thali",
    name: "Bengali Rice Thali",
    category: "biryani",
    price: 350,
    image:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Steamed rice with dal, seasonal bhaji and a slow-cooked curry of the day.",
    veg: false,
    spicy: 1,
  },

  /* ------------------------------------------------------------- MAIN COURSE */
  {
    id: "butter-chicken",
    name: "Butter Chicken",
    category: "mains",
    price: 360,
    image:
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Tandoori chicken folded into a velvety tomato, butter and cashew gravy.",
    veg: false,
    spicy: 1,
    badge: "Bestseller",
  },
  {
    id: "chicken-bhuna",
    name: "Chicken Bhuna",
    category: "mains",
    price: 340,
    image:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Chicken cooked down in a thick onion masala until every piece is glossy.",
    veg: false,
    spicy: 2,
  },
  {
    id: "mutton-korma",
    name: "Mutton Korma",
    category: "mains",
    price: 420,
    image:
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Mutton simmered slowly in yogurt, cashew and fried onion until fork-tender.",
    veg: false,
    spicy: 2,
  },
  {
    id: "beef-kala-bhuna",
    name: "Beef Kala Bhuna",
    category: "mains",
    price: 380,
    image:
      "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Chattogram-style beef bhuna, dark and deeply spiced — best with porota.",
    veg: false,
    spicy: 3,
    badge: "Chef's Pick",
  },
  {
    id: "grilled-chicken-greens",
    name: "Grilled Chicken & Greens",
    category: "mains",
    price: 390,
    image:
      "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Charred chicken thigh with garlic greens, roast lemon and a light jus.",
    veg: false,
    spicy: 1,
  },
  {
    id: "pepper-steak",
    name: "Pepper Steak",
    category: "mains",
    price: 650,
    image:
      "https://images.unsplash.com/photo-1615937657715-bc7b4b7962c1?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Pan-seared beef with a green peppercorn sauce and hand-cut fries.",
    veg: false,
    spicy: 1,
    badge: "New",
  },

  /* --------------------------------------------------------------- FAST FOOD */
  {
    id: "smash-beef-burger",
    name: "Smash Beef Burger",
    category: "fastfood",
    price: 280,
    image:
      "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Double-smashed beef, aged cheddar, pickles and house sauce in a toasted bun.",
    veg: false,
    spicy: 1,
    badge: "Bestseller",
  },
  {
    id: "double-beef-burger",
    name: "Double Beef Burger",
    category: "fastfood",
    price: 380,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Two beef patties, smoked cheese, caramelised onion and mustard mayo.",
    veg: false,
    spicy: 2,
  },
  {
    id: "crispy-chicken-burger",
    name: "Crispy Chicken Burger",
    category: "fastfood",
    price: 300,
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Buttermilk-fried chicken, slaw and chipotle mayo in a brioche bun.",
    veg: false,
    spicy: 2,
    badge: "New",
  },
  {
    id: "bbq-chicken-pizza",
    name: "BBQ Chicken Pizza",
    category: "fastfood",
    price: 450,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Wood-fired base with smoky BBQ chicken, red onion and mozzarella.",
    veg: false,
    spicy: 1,
  },
  {
    id: "margherita-pizza",
    name: "Margherita Pizza",
    category: "fastfood",
    price: 380,
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "San Marzano tomato, fresh mozzarella, basil and a drizzle of olive oil.",
    veg: true,
    spicy: 0,
  },
  {
    id: "chow-mein",
    name: "Chicken Chow Mein",
    category: "fastfood",
    price: 260,
    image:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Wok-tossed noodles with chicken, cabbage, carrot and a hint of dark soy.",
    veg: false,
    spicy: 1,
  },

  /* ------------------------------------------------------------------ COMBOS */
  {
    id: "family-feast",
    name: "Family Feast for 4",
    category: "combos",
    price: 1590,
    oldPrice: 1850,
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Kacchi biryani, chicken roast, borhani, salad and firni — a full dastarkhan for four.",
    veg: false,
    spicy: 2,
    badge: "Combo",
    serves: "Serves 4",
  },
  {
    id: "tandoori-platter",
    name: "Tandoori Platter",
    category: "combos",
    price: 890,
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Seekh kebab, chicken tikka, tandoori naan and mint chutney — straight off the coals.",
    veg: false,
    spicy: 2,
    badge: "Combo",
    serves: "Serves 2–3",
  },
  {
    id: "butter-chicken-naan",
    name: "Butter Chicken & Naan",
    category: "combos",
    price: 790,
    oldPrice: 900,
    image:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Our butter chicken with two garlic-butter naan and a side of cucumber raita.",
    veg: false,
    spicy: 1,
    badge: "Combo",
    serves: "Serves 2",
  },
  {
    id: "weekend-breakfast",
    name: "Weekend Breakfast Spread",
    category: "combos",
    price: 450,
    image:
      "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Paratha, dim bhuna, halwa and chai — the slow Friday morning, sorted.",
    veg: false,
    spicy: 1,
    badge: "Combo",
    serves: "Serves 2",
  },

  /* ---------------------------------------------------------------- DESSERTS */
  {
    id: "chocolate-molten-cake",
    name: "Molten Chocolate Cake",
    category: "desserts",
    price: 320,
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Warm chocolate cake with a molten centre and a spoon of vanilla ice cream.",
    veg: true,
    spicy: 0,
    badge: "Bestseller",
  },
  {
    id: "caramel-custard",
    name: "Caramel Custard",
    category: "desserts",
    price: 220,
    image:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Silky baked custard under a dark caramel glaze, finished with sea salt.",
    veg: true,
    spicy: 0,
  },
  {
    id: "strawberry-panna-cotta",
    name: "Strawberry Panna Cotta",
    category: "desserts",
    price: 260,
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&h=700&q=80",
    description:
      "Vanilla-bean panna cotta with macerated strawberries and pistachio crumb.",
    veg: true,
    spicy: 0,
  },

  /* ------------------------------------------------------------------ DRINKS */
  {
    id: "mango-lassi",
    name: "Mango Lassi",
    category: "drinks",
    price: 120,
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&h=700&q=80",
    description: "Thick mango lassi made with sweet alphonso pulp and yogurt.",
    veg: true,
    spicy: 0,
    badge: "Bestseller",
  },
  {
    id: "mint-lemonade",
    name: "Mint Lemonade",
    category: "drinks",
    price: 100,
    image:
      "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=900&h=700&q=80",
    description: "Fresh lime, crushed mint and soda over plenty of ice.",
    veg: true,
    spicy: 0,
  },
  {
    id: "iced-tea",
    name: "Iced Tea",
    category: "drinks",
    price: 90,
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&h=700&q=80",
    description: "Slow-brewed black tea with lemon and a whisper of cardamom.",
    veg: true,
    spicy: 0,
  },
  {
    id: "strawberry-cooler",
    name: "Strawberry Cooler",
    category: "drinks",
    price: 150,
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&h=700&q=80",
    description: "Strawberry, lime and mint shaken with sparkling water.",
    veg: true,
    spicy: 0,
  },
];
