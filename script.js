// ===================== CART SYSTEM WITH USER LOGIN =====================

// Load current user from localStorage
let currentUser = JSON.parse(localStorage.getItem("user")) || null;

// Initialize cart (per user basis)
let cart = [];
if (currentUser) {
  cart = JSON.parse(localStorage.getItem(`cart_${currentUser.username}`)) || [];
}

// Save cart to localStorage for the current user
function saveCart() {
  if (currentUser) {
    localStorage.setItem(`cart_${currentUser.username}`, JSON.stringify(cart));
  }
}

// Update cart badge count
function updateCartCount() {
  const badge = document.getElementById("orderCount");
  if (badge) {
    badge.textContent = cart.length;
  }
}
updateCartCount();

// Add item to cart
function addToCart(name, price) {
  cart.push({ name, price, qty: 1 });
  saveCart();
  updateCartCount();
  renderCartItems();
}

// Remove item from cart
function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCartItems();
}

// Increment quantity
function incrementQty(index) {
  cart[index].qty++;
  saveCart();
  updateCartCount();
  renderCartItems();
}

// Decrement quantity
function decrementQty(index) {
  if (cart[index].qty > 1) {
    cart[index].qty--;
  } else {
    removeFromCart(index);
    return;
  }
  saveCart();
  updateCartCount();
  renderCartItems();
}
// Global variable for discounts
let appliedDiscount = 0;

// Render cart items in review cart (order.html Step 2)
function renderCartItems() {
  const cartList = document.getElementById("cartItems");
  if (!cartList) return;

  cartList.innerHTML = "";
  let subtotal = 0;

  if (cart.length === 0) {
    cartList.innerHTML = `
      <div class="empty-cart">
        <p>Your cart is empty. Please select some products first.</p>
      </div>
    `;
    document.getElementById("subtotal").textContent = "$0.00";
    document.getElementById("shipping").textContent = "$5.99";
    document.getElementById("total").textContent = "$5.99"; // default shipping
    document.getElementById("discountRow").style.display = "none";
    return;
  }

  cart.forEach((item, i) => {
    subtotal += item.price * item.qty;

    const div = document.createElement("div");
    div.classList.add("cart-item");
   div.innerHTML = `
  <span>${item.name} - $${item.price} × ${item.qty} = 
  <strong>$${(item.price * item.qty).toFixed(2)}</strong></span>
  <button class="cart-btn minus-btn" onclick="decrementQty(${i})">−</button>
  <button class="cart-btn plus-btn" onclick="incrementQty(${i})">+</button>
  <button class="cart-btn delete-btn" onclick="removeFromCart(${i})">🗑 Delete</button>
`;

    cartList.appendChild(div);
  });

  // === Update summary section ===
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shipping");
  const discountRow = document.getElementById("discountRow");
  const discountEl = document.getElementById("discount");
  const totalEl = document.getElementById("total");

  const shipping = 5.99;
  let discount = appliedDiscount;

  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  shippingEl.textContent = `$${shipping.toFixed(2)}`;

  if (discount > 0) {
    discountRow.style.display = "flex";
    discountEl.textContent = `-$${discount.toFixed(2)}`;
  } else {
    discountRow.style.display = "none";
  }

  totalEl.textContent = `$${(subtotal + shipping - discount).toFixed(2)}`;
}
// Apply promo code
function applyPromoCode() {
  const code = document.getElementById("promoCode").value.trim().toUpperCase();
  let subtotal = 0;

  cart.forEach(item => subtotal += item.price * item.qty);

  if (code === "SAVE10") {
    appliedDiscount = subtotal * 0.10; // 10% off
    alert("Promo code applied: 10% off!");
  } else if (code === "SAVE20") {
    appliedDiscount = subtotal * 0.20; // 20% off
    alert("Promo code applied: 20% off!");
  } else if (code === "FREESHIP") {
    appliedDiscount = 5.99; // Free shipping
    alert("Promo code applied: Free Shipping!");
  } else if (code === "WELCOME5") {
    appliedDiscount = 5; // Flat $5 off
    alert("Promo code applied: $5 off!");
  } else {
    appliedDiscount = 0;
    alert("❌ Invalid promo code.");
  }

  renderCartItems(); // refresh summary
}





// ---------- ORDER FLOW STEPS ----------
let currentStep = 1;

function showStep(step) {
  document.querySelectorAll(".order-step-content").forEach(el => el.classList.remove("active"));
  const current = document.getElementById("step" + step);
  if (current) current.classList.add("active");
  currentStep = step;
}

function nextStep() {
  showStep(currentStep + 1);
}
function prevStep() {
  if (currentStep > 1) showStep(currentStep - 1);
}
document.addEventListener("DOMContentLoaded", () => {
  showStep(1);
  renderCartItems();
});

// ===================== USER AUTH SYSTEM =====================
document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const welcomeMsg = document.getElementById("welcomeMsg");
  const loginModal = document.getElementById("loginModal");
  const submitLogin = document.getElementById("submitLogin");
  const closeModal = document.getElementById("closeModal");

  // Update UI initially
  updateAuthUI();

  // Open modal
  if (loginBtn) loginBtn.addEventListener("click", () => loginModal.style.display = "block");
  if (closeModal) closeModal.addEventListener("click", () => loginModal.style.display = "none");

  // Submit login
  if (submitLogin) {
    submitLogin.addEventListener("click", () => {
      const username = document.getElementById("username").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value.trim();

      if (username && email && password) {
        currentUser = { username, email };
        localStorage.setItem("user", JSON.stringify(currentUser));

        // Load this user's cart
        cart = JSON.parse(localStorage.getItem(`cart_${currentUser.username}`)) || [];
        updateCartCount();

        loginModal.style.display = "none";
        updateAuthUI();
      } else {
        alert("Please fill in all fields.");
      }
    });
  }

  // Logout
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("user");
      currentUser = null;
      cart = [];
      updateCartCount();
      renderCartItems();
      updateAuthUI();
    });
  }

  function updateAuthUI() {
    if (currentUser) {
      loginBtn.style.display = "none";
      logoutBtn.style.display = "inline-block";
      welcomeMsg.textContent = `Welcome, ${currentUser.username}`;
    } else {
      loginBtn.style.display = "inline-block";
      logoutBtn.style.display = "none";
      welcomeMsg.textContent = "";
    }
  }
});

// ===================== ADD TO CART PROTECTION =====================
// Works on products.html and order.html Step 1
document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (!currentUser) {
      // Not logged in -> force login
      const modal = document.getElementById("loginModal");
      if (modal) modal.style.display = "block";
      return;
    }

    // Logged in -> proceed
    addToCart(btn.dataset.product, parseFloat(btn.dataset.price));

    // Feedback
    const originalText = btn.textContent;
    btn.textContent = "✔ Added!";
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = originalText;
      btn.disabled = false;
    }, 1500);
  });
});
