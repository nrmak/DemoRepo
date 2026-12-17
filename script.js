// Get the elements used by the cart and navigation.
const cartButton = document.getElementById("cart-button");
const cartPanel = document.getElementById("cart-panel");
const cartOverlay = document.getElementById("cart-overlay");
const closeCartButton = document.getElementById("close-cart");
const cartItemsElement = document.getElementById("cart-items");
const cartCountElement = document.getElementById("cart-count");
const cartTotalElement = document.getElementById("cart-total");
const toast = document.getElementById("toast");
const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

// Load saved cart items, or start with an empty cart.
let cart = JSON.parse(localStorage.getItem("aarnaCart")) || [];

// Format prices in Indian Rupees.
function formatPrice(price) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);
}

// Save the cart so it remains after the page is refreshed.
function saveCart() {
    localStorage.setItem("aarnaCart", JSON.stringify(cart));
}

// Update the cart count, items, and total price.
function renderCart() {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    cartCountElement.textContent = itemCount;
    cartTotalElement.textContent = formatPrice(total);

    if (cart.length === 0) {
        cartItemsElement.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        return;
    }

    cartItemsElement.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <h3>${item.name}</h3>
                <p class="cart-item-price">${formatPrice(item.price)} each</p>
                <div class="quantity-controls">
                    <button data-action="decrease" data-id="${item.id}" aria-label="Decrease ${item.name} quantity">−</button>
                    <span>${item.quantity}</span>
                    <button data-action="increase" data-id="${item.id}" aria-label="Increase ${item.name} quantity">+</button>
                </div>
            </div>
            <button class="remove-item" data-action="remove" data-id="${item.id}">Remove</button>
        </div>
    `).join("");
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function openCart() {
    cartPanel.classList.add("open");
    cartOverlay.classList.add("visible");
    cartPanel.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-open");
    closeCartButton.focus();
}

function closeCart() {
    cartPanel.classList.remove("open");
    cartOverlay.classList.remove("visible");
    cartPanel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cart-open");
}

// Add a product or increase its quantity when it already exists.
document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
        const id = button.dataset.id;
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id,
                name: button.dataset.name,
                price: Number(button.dataset.price),
                quantity: 1
            });
        }

        saveCart();
        renderCart();
        showToast(`${button.dataset.name} added to cart`);
    });
});

// Handle quantity changes and item removal within the cart.
cartItemsElement.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    const item = cart.find(product => product.id === button.dataset.id);
    if (!item) return;

    if (button.dataset.action === "increase") {
        item.quantity += 1;
    } else if (button.dataset.action === "decrease") {
        item.quantity -= 1;
        if (item.quantity === 0) {
            cart = cart.filter(product => product.id !== item.id);
        }
    } else if (button.dataset.action === "remove") {
        cart = cart.filter(product => product.id !== item.id);
    }

    saveCart();
    renderCart();
});

cartButton.addEventListener("click", openCart);
closeCartButton.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeCart();
});

// Mobile menu toggle.
menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
});

mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

document.getElementById("checkout-button").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Your cart is empty");
    } else {
        showToast("Checkout is a demo feature");
    }
});

document.getElementById("year").textContent = new Date().getFullYear();

renderCart();
