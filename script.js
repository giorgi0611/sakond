// პროდუქტები და ფასები შეგიძლია შეცვალო ამ სიაში.
// price ველში ჩაწერე მხოლოდ რიცხვი.
const products = [
  {
    name: "კლასიკური ეკლერი",
    category: "ტკბილეული",
    label: "ტკბილეული",
    emoji: "🍰",
    description: "ნაზი კრემი და შოკოლადის მინანქარი.",
    price: 5
  },
  {
    name: "შოკოლადის ეკლერი",
    category: "ტკბილეული",
    label: "ტკბილეული",
    emoji: "🍫",
    description: "შოკოლადის კრემითა და ხრაშუნა ცომით.",
    price: 6
  },
  {
    name: "პეპერონის პიცა",
    category: "ცომეული",
    label: "ცომეული",
    emoji: "🍕",
    description: "ყველი, პეპერონი და არომატული სოუსი.",
    price: 22
  },
  {
    name: "მარგარიტა",
    category: "ცომეული",
    label: "ცომეული",
    emoji: "🍕",
    description: "პომიდვრის სოუსი, ყველი და რეჰანი.",
    price: 18
  },
  {
    name: "შემწვარი კარტოფილი",
    category: "შემწვარი",
    label: "შემწვარი კერძი",
    emoji: "🍟",
    description: "ხრაშუნა კარტოფილი.",
    price: 8
  },
  {
    name: "შემწვარი ქათამი",
    category: "შემწვარი",
    label: "შემწვარი კერძი",
    emoji: "🍗",
    description: "სანელებლებით მომზადებული.",
    price: 18
  },
  {
    name: "ბოსტნეულის სალათი",
    category: "სალათები",
    label: "სალათი",
    emoji: "🥗",
    description: "ახალი ბოსტნეულით მომზადებული.",
    price: 12
  },
  {
    name: "ლიმონათი",
    category: "სასმელები",
    label: "სასმელი",
    emoji: "🥤",
    description: "გამაგრილებელი სასმელი.",
    price: 5
  }
];

// როცა ტელეფონის ნომერს გაიგებ, ჩაწერე ბრჭყალებში.
const phoneNumber = "+995 577-12-44-17";

const grid = document.querySelector("#product-grid");
const sortSelect = document.querySelector("#price-sort");
let selectedCategory = "all";

// პროდუქტების ჩვენება და ფასით დალაგება
function renderProducts() {
  let shownProducts = selectedCategory === "all"
    ? [...products]
    : products.filter(product => product.category === selectedCategory);

  const sortOrder = sortSelect ? sortSelect.value : "high";

  shownProducts.sort((a, b) =>
    sortOrder === "low"
      ? a.price - b.price
      : b.price - a.price
  );

  grid.innerHTML = shownProducts.map(product => `
    <article class="product-card">
      <div class="product-visual">
        <span class="product-tag">${product.label}</span>
        <span class="emoji" aria-hidden="true">${product.emoji}</span>
      </div>

      <div class="product-info">
        <div class="product-top">
          <h3 class="product-name">${product.name}</h3>
          <span class="product-price">${product.price} ₾</span>
        </div>

        <p class="product-description">${product.description}</p>

        <button
          class="add-to-cart"
          type="button"
          data-add="${product.name}"
        >
          დამატება +
        </button>
      </div>
    </article>
  `).join("");
}

// კატეგორიის ფილტრები
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active")?.classList.remove("active");
    button.classList.add("active");

    selectedCategory = button.dataset.filter;
    renderProducts();
  });
});

// ფასით დალაგება
if (sortSelect) {
  sortSelect.addEventListener("change", renderProducts);
}

// კალათის ელემენტები
const cartItemsElement = document.querySelector("#cart-items");
const cartCountElement = document.querySelector("#cart-count");
const cartTotalElement = document.querySelector("#cart-total");
const clearCartButton = document.querySelector("#clear-cart");

// ადრე დამატებული პროდუქტების აღდგენა
let cart = [];

try {
  const savedCart = JSON.parse(localStorage.getItem("salisi-cart") || "[]");
  cart = Array.isArray(savedCart) ? savedCart : [];
} catch {
  cart = [];
}

function saveCart() {
  localStorage.setItem("salisi-cart", JSON.stringify(cart));
}

// კალათის ჩვენება და ჯამის დათვლა
function renderCart() {
  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  cartCountElement.textContent = totalQuantity;
  cartTotalElement.textContent = `${totalPrice} ₾`;

  if (cart.length === 0) {
    cartItemsElement.innerHTML =
      '<p class="cart-empty">ჯერ პროდუქტი არ დაგიმატებია.</p>';
    return;
  }

  cartItemsElement.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <span>${item.price} ₾ × ${item.quantity}</span>
      </div>

      <div class="cart-item-controls">
        <button
          type="button"
          data-cart-action="minus"
          data-name="${item.name}"
          aria-label="ერთით დაკლება"
        >−</button>

        <span>${item.quantity}</span>

        <button
          type="button"
          data-cart-action="plus"
          data-name="${item.name}"
          aria-label="ერთით მომატება"
        >+</button>

        <button
          type="button"
          class="remove-item"
          data-cart-action="remove"
          data-name="${item.name}"
          aria-label="პროდუქტის წაშლა"
        >×</button>
      </div>
    </div>
  `).join("");
}

// პროდუქტის კალათაში დამატება
grid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const product = products.find(
    item => item.name === button.dataset.add
  );

  if (!product) return;

  const cartItem = cart.find(
    item => item.name === product.name
  );

  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
});

// კალათაში რაოდენობის შეცვლა ან პროდუქტის წაშლა
cartItemsElement.addEventListener("click", event => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;

  const item = cart.find(
    product => product.name === button.dataset.name
  );

  if (!item) return;

  if (button.dataset.cartAction === "plus") {
    item.quantity += 1;
  } else if (button.dataset.cartAction === "minus") {
    item.quantity -= 1;

    if (item.quantity <= 0) {
      cart = cart.filter(product => product.name !== item.name);
    }
  } else if (button.dataset.cartAction === "remove") {
    cart = cart.filter(product => product.name !== item.name);
  }

  saveCart();
  renderCart();
});

// კალათის გასუფთავება
clearCartButton.addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
});

// ტელეფონის ნომრის ჩვენება და დაკოპირება
const copyPhoneButton = document.querySelector("#copy-phone-button");
const phoneDisplay = document.querySelector("#phone-display");

if (phoneNumber.trim() && copyPhoneButton && phoneDisplay) {
  phoneDisplay.textContent = phoneNumber;
  copyPhoneButton.hidden = false;

  const originalButtonContent = copyPhoneButton.innerHTML;

  copyPhoneButton.addEventListener("click", async () => {
    let copied = false;

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API მიუწვდომელია");
      }

      await navigator.clipboard.writeText(phoneNumber);
      copied = true;
    } catch {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = phoneNumber;
      temporaryInput.setAttribute("readonly", "");
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";

      document.body.appendChild(temporaryInput);
      temporaryInput.select();

      try {
        copied = document.execCommand("copy");
      } finally {
        temporaryInput.remove();
      }
    }

    copyPhoneButton.textContent = copied
      ? "ნომერი დაკოპირდა ✓"
      : "კოპირება ვერ მოხერხდა";

    setTimeout(() => {
      copyPhoneButton.innerHTML = originalButtonContent;
    }, 1800);
  });
}

// მობილურის ნავიგაციის მენიუ
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// მუქი და ღია თემა
const themeButton = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
}

function updateThemeButton() {
  const isDark = document.body.classList.contains("dark-mode");
  themeButton.textContent = isDark ? "☀️" : "🌙";
  themeButton.setAttribute(
    "aria-label",
    isDark ? "ღია თემის ჩართვა" : "მუქი თემის ჩართვა"
  );
}

if (themeButton) {
  updateThemeButton();

  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    updateThemeButton();
  });
}

// მიმდინარე წელი და გვერდის საწყისი ჩვენება
const yearElement = document.querySelector("#year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

renderProducts();
renderCart();
// Messenger-ით შეკვეთის სიის მომზადება
const messengerOrderButton = document.querySelector("#send-messenger-order");
const messengerOrderStatus = document.querySelector("#messenger-order-status");
const messengerChatLink = "https://www.facebook.com/messages/t/61560840190104";

async function copyOrderToClipboard(text) {
  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error("Clipboard API მიუწვდომელია");
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      temporaryInput.remove();
    }
    return copied;
  }
}

messengerOrderButton.addEventListener("click", async () => {
  if (cart.length === 0) {
    messengerOrderStatus.textContent = "ჯერ კალათაში პროდუქტი დაამატე.";
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const orderLines = cart.map(item =>
    "• " + item.name + " × " + item.quantity + " — " +
    (item.price * item.quantity) + " ₾"
  );

  const orderText = [
    "გამარჯობა, მინდა შეკვეთა:",
    ...orderLines,
    "ჯამი: " + total + " ₾"
  ].join("\n");

  // ჩატი ღილაკზე დაჭერისას იხსნება.
  window.open(messengerChatLink, "_blank");

  const copied = await copyOrderToClipboard(orderText);
  messengerOrderStatus.textContent = copied
    ? "შეკვეთა დაკოპირდა. Messenger-ში ჩასვი Ctrl + V-ით და დააჭირე გაგზავნას."
    : "Messenger გაიხსნა, მაგრამ კოპირება ვერ მოხერხდა. ჩასვი შეკვეთა ხელით.";
});