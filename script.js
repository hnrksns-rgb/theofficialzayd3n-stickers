const cart = new Map();
const bagCount = document.querySelector("#bag-count");
const cartItemCount = document.querySelector("#cart-item-count");
const cartItems = document.querySelector("#cart-items");
const cartSubtotal = document.querySelector("#cart-subtotal");
const shippingNote = document.querySelector("#shipping-note");
const toast = document.querySelector("#toast");
const drawer = document.querySelector("#cart-drawer");
let toastTimeout;

function formatPrice(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

function renderCart() {
  const items = [...cart.values()];
  const quantity = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  bagCount.textContent = quantity;
  cartItemCount.textContent = `(${quantity})`;
  cartSubtotal.textContent = formatPrice(subtotal);
  shippingNote.textContent = subtotal >= 2.99
    ? "You've unlocked free shipping. Nice."
    : `You're ${formatPrice(2.99 - subtotal)} away from free shipping.`;

  if (items.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart">Your bag's looking a little lonely.<br /><a href="#shop" id="continue-shopping">Find it a friend ↗</a></div>`;
    return;
  }

  cartItems.innerHTML = items.map((item) => `
    <div class="cart-line" data-item="${item.name}">
      <div class="cart-thumb" aria-hidden="true">AH</div>
      <div>
        <div class="cart-product-name">${item.name}</div>
        <div class="cart-product-price">${formatPrice(item.price)} · One size</div>
        <div class="quantity-control" aria-label="Quantity for ${item.name}">
          <button type="button" data-action="decrease" aria-label="Decrease ${item.name} quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" aria-label="Increase ${item.name} quantity">+</button>
        </div>
        <br /><button class="remove-item" type="button" data-action="remove">Remove</button>
      </div>
      <div class="cart-line-total">${formatPrice(item.price * item.quantity)}</div>
    </div>
  `).join("");
}

function addToCart(name, price) {
  const item = cart.get(name);
  if (item) item.quantity += 1;
  else cart.set(name, { name, price, quantity: 1 });
  renderCart();
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2100);
}

function setCartOpen(open) {
  document.body.classList.toggle("cart-open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  if (open) document.querySelector("#close-cart").focus();
  else document.querySelector("#open-cart").focus();
}

document.querySelectorAll(".quick-add").forEach((button) => {
  button.addEventListener("click", () => addToCart(button.dataset.name, Number(button.dataset.price)));
});

document.querySelector("#open-cart").addEventListener("click", () => setCartOpen(true));
document.querySelector("#close-cart").addEventListener("click", () => setCartOpen(false));
document.querySelector("#cart-backdrop").addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setCartOpen(false);
});

cartItems.addEventListener("click", (event) => {
  if (event.target.closest("#continue-shopping")) {
    setCartOpen(false);
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const row = button.closest("[data-item]");
  const item = cart.get(row.dataset.item);
  if (!item) return;
  if (button.dataset.action === "increase") item.quantity += 1;
  if (button.dataset.action === "decrease") item.quantity -= 1;
  if (button.dataset.action === "remove" || item.quantity <= 0) cart.delete(item.name);
  renderCart();
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-button.active").classList.remove("active");
    button.classList.add("active");
    document.querySelectorAll(".product-card").forEach((card) => {
      card.hidden = button.dataset.filter !== "all" && card.dataset.category !== button.dataset.filter;
    });
  });
});

document.querySelector("#sort-products").addEventListener("change", (event) => {
  const grid = document.querySelector("#product-grid");
  const cards = [...grid.querySelectorAll(".product-card")];
  const sortBy = event.target.value;
  if (sortBy === "low") cards.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
  if (sortBy === "high") cards.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
  if (sortBy === "featured") cards.sort((a, b) => Number(a.dataset.originalOrder) - Number(b.dataset.originalOrder));
  cards.forEach((card) => grid.append(card));
});

document.querySelectorAll(".product-card").forEach((card, index) => {
  card.dataset.originalOrder = index;
});

document.querySelector(".search-toggle").addEventListener("click", () => {
  const query = window.prompt("Looking for something in the drop?");
  if (!query) return;
  const normalizedQuery = query.trim().toLowerCase();
  const cards = [...document.querySelectorAll(".product-card")];
  const matches = cards.filter((card) => card.dataset.name.toLowerCase().includes(normalizedQuery));
  cards.forEach((card) => { card.hidden = !matches.includes(card); });
  document.querySelectorAll(".filter-button").forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#signup-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#email");
  if (!email.checkValidity()) {
    email.reportValidity();
    return;
  }
  document.querySelector("#signup-message").textContent = "You're on the list. See you at the next drop ✳";
  event.currentTarget.reset();
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  window.alert("This website is all fake there arent any sticker sorry.");
});

document.querySelector("#year").textContent = new Date().getFullYear();
