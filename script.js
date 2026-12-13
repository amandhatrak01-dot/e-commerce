const products = [
  {
    id: 1,
    name: "Sunday Ceramic Mug",
    category: "Home",
    price: 28,
    description: "Hand-glazed stoneware for your slowest mornings.",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80",
    badge: "Bestseller"
  },
  {
    id: 2,
    name: "Everywhere Tote",
    category: "Accessories",
    price: 34,
    description: "An easygoing carry-all, made from sturdy cotton.",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80",
    badge: "Good pick"
  },
  {
    id: 3,
    name: "Soft Landing Candle",
    category: "Wellness",
    price: 24,
    description: "A warm cedar and fig scent for winding down.",
    image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=80",
    badge: "Small batch"
  },
  {
    id: 4,
    name: "Sunday Market Vase",
    category: "Home",
    price: 42,
    description: "A sculptural little home for whatever's in bloom.",
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=700&q=80",
    badge: ""
  },
  {
    id: 5,
    name: "Day Off Sunglasses",
    category: "Accessories",
    price: 38,
    description: "Easy, classic frames for brighter days ahead.",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80",
    badge: "Just in"
  },
  {
    id: 6,
    name: "Quiet Hours Journal",
    category: "Wellness",
    price: 19,
    description: "A little space for big thoughts and small lists.",
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=700&q=80",
    badge: ""
  },
  {
    id: 7,
    name: "Sunday Linen Throw",
    category: "Home",
    price: 68,
    description: "A soft, breathable layer for your favorite corner.",
    image: "https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=700&q=80",
    badge: "Staff favorite"
  },
  {
    id: 8,
    name: "Little Rituals Set",
    category: "Wellness",
    price: 32,
    description: "A lovely trio to make the everyday feel intentional.",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80",
    badge: ""
  }
];

const CART_STORAGE_KEY = "good-goods-cart";
const FREE_SHIPPING_THRESHOLD = 75;
const productGrid = document.querySelector("#product-grid");
const emptyState = document.querySelector("#empty-state");
const categoryFilters = document.querySelector("#category-filters");
const searchInput = document.querySelector("#search-input");
const cartDrawer = document.querySelector("#cart-drawer");
const drawerBackdrop = document.querySelector("#drawer-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const toast = document.querySelector("#toast");
let activeCategory = "All";
let cart = loadCart();
let toastTimer;

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedCart)) return [];
    return savedCart
      .filter((item) => item && Number.isInteger(item.id) && Number.isInteger(item.quantity) && item.quantity > 0 && products.some((product) => product.id === item.id))
      .map(({ id, quantity }) => ({ id, quantity }));
  } catch (error) {
    console.warn("Could not load the saved cart.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.warn("Could not save the cart.", error);
    showToast("Your cart couldn't be saved on this device.");
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function renderProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to cart">
          <span aria-hidden="true">+</span> Add to bag
        </button>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <div class="product-name-row"><span class="product-name">${product.name}</span><span class="product-price">${formatPrice(product.price)}</span></div>
        <p class="product-description">${product.description}</p>
      </div>
    </article>
  `).join("");
  emptyState.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;
  document.querySelector("#result-count").textContent = `${visibleProducts.length} finds`;
}

function addToCart(id) {
  const existingItem = cart.find((item) => item.id === id);
  if (existingItem) existingItem.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  const product = products.find((item) => item.id === id);
  showToast(`${product.name} added to your bag`);
}

function changeQuantity(id, amount) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
  showToast("Item removed from your bag");
}

function renderCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#drawer-count").textContent = `(${count})`;
  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  cartEmpty.hidden = count > 0;
  cartItems.hidden = count === 0;
  cartFooter.hidden = count === 0;

  if (count === 0) {
    cartItems.innerHTML = "";
    document.querySelector("#shipping-progress").innerHTML = "";
    return;
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  document.querySelector("#shipping-progress").innerHTML = remaining
    ? `You're ${formatPrice(remaining)} away from free shipping.<span class="shipping-track"><span style="width:${progress}%"></span></span>`
    : `<strong>You've unlocked free shipping!</strong><span class="shipping-track"><span style="width:100%"></span></span>`;

  cartItems.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `
      <article class="cart-item">
        <img src="${product.image}" alt="">
        <div class="cart-item-details">
          <span class="cart-item-category">${product.category}</span>
          <h3 class="cart-item-name">${product.name}</h3>
          <span class="cart-item-price">${formatPrice(product.price)} each</span>
          <div class="quantity-control" aria-label="Quantity for ${product.name}">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Decrease ${product.name} quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Increase ${product.name} quantity">+</button>
          </div>
        </div>
        <div class="cart-item-end">
          <strong class="cart-item-line-price">${formatPrice(product.price * item.quantity)}</strong>
          <button class="remove-item" type="button" data-remove="${product.id}">Remove</button>
        </div>
      </article>
    `;
  }).join("");
}

function setDrawerOpen(isOpen) {
  cartDrawer.classList.toggle("open", isOpen);
  drawerBackdrop.classList.toggle("open", isOpen);
  cartDrawer.setAttribute("aria-hidden", String(!isOpen));
  document.body.classList.toggle("locked", isOpen);
  if (isOpen) document.querySelector("#close-cart").focus();
}

function setCheckoutOpen(isOpen) {
  const modal = document.querySelector("#checkout-modal");
  modal.classList.toggle("open", isOpen);
  document.querySelector("#checkout-backdrop").classList.toggle("open", isOpen);
  modal.setAttribute("aria-hidden", String(!isOpen));
  document.body.classList.toggle("locked", isOpen);
  if (isOpen) document.querySelector("#checkout-name").focus();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  categoryFilters.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("active", chip === button));
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) changeQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(Number(removeButton.dataset.remove));
});

document.querySelector("#cart-trigger").addEventListener("click", () => setDrawerOpen(true));
document.querySelector("#close-cart").addEventListener("click", () => setDrawerOpen(false));
drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
document.querySelector("#continue-shopping").addEventListener("click", () => {
  setDrawerOpen(false);
  document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#checkout-trigger").addEventListener("click", () => {
  setDrawerOpen(false);
  const quantity = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + products.find((product) => product.id === item.id).price * item.quantity, 0);
  document.querySelector("#checkout-summary").innerHTML = `<span>${quantity} ${quantity === 1 ? "item" : "items"} in your bag</span><strong>${formatPrice(subtotal)}</strong>`;
  document.querySelector("#checkout-form").hidden = false;
  document.querySelector(".demo-note").hidden = false;
  document.querySelector("#order-confirmation").hidden = true;
  setCheckoutOpen(true);
});

document.querySelector("#close-checkout").addEventListener("click", () => setCheckoutOpen(false));
document.querySelector("#checkout-backdrop").addEventListener("click", () => setCheckoutOpen(false));
document.querySelector("#checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!cart.length) {
    setCheckoutOpen(false);
    showToast("Your bag is empty.");
    return;
  }
  cart = [];
  saveCart();
  renderCart();
  document.querySelector("#checkout-form").hidden = true;
  document.querySelector(".demo-note").hidden = true;
  document.querySelector("#order-confirmation").hidden = false;
});

document.querySelector("#finish-order").addEventListener("click", () => setCheckoutOpen(false));
document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#newsletter-message").textContent = "You're on the list. Keep an eye on your inbox!";
  event.currentTarget.reset();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  setDrawerOpen(false);
  setCheckoutOpen(false);
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
