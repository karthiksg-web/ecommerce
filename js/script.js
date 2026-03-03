/*  ============================================================
    SCRIPT.JS — My Fashion Store
    Features: Auth, Cart, Wishlist, Search, Dark Mode, Toast
    ============================================================ */

/* ───────────────────────────────────────────────
   DARK MODE
   ─────────────────────────────────────────────── */
function initDarkMode() {
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = saved === 'dark' ? '☀️' : '🌙';
}

function toggleDarkMode() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌙';
}

/* ───────────────────────────────────────────────
   TOAST
   ─────────────────────────────────────────────── */
function showToast(msg, type = 'info') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  const icons = { success: '✅', error: '❌', info: '🛍️', wishlist: '❤️' };
  toast.className = type;
  toast.innerHTML = `<span>${icons[type] || '💬'}</span> ${msg}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ───────────────────────────────────────────────
   AUTH — SIGNUP
   ─────────────────────────────────────────────── */
function signupUser() {
  const nameEl  = document.getElementById('signupName');
  const emailEl = document.getElementById('signupEmail');
  const passEl  = document.getElementById('signupPassword');
  const errEl   = document.getElementById('formError');
  const okEl    = document.getElementById('formSuccess');

  const name     = nameEl.value.trim();
  const email    = emailEl.value.trim();
  const password = passEl.value;

  // Validation
  if (!name || name.length < 2) {
    showFormError(errEl, 'Name must be at least 2 characters.');
    return false;
  }
  if (!isValidEmail(email)) {
    showFormError(errEl, 'Please enter a valid email address.');
    return false;
  }
  if (password.length < 6) {
    showFormError(errEl, 'Password must be at least 6 characters.');
    return false;
  }

  // Store users array in localStorage
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const exists = users.find(u => u.email === email);
  if (exists) {
    showFormError(errEl, 'An account with this email already exists.');
    return false;
  }

  const newUser = { name, email, password, createdAt: new Date().toISOString() };
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));

  // ✅ Log to browser console as requested
  console.log('%c[My Fashion Store] New User Registered:', 'color:#a855f7;font-weight:bold;font-size:14px');
  console.table({ name, email, createdAt: newUser.createdAt });
  console.log('%cAll registered users:', 'color:#f59e0b;font-weight:bold');
  console.table(users);

  if (errEl) errEl.style.display = 'none';
  if (okEl) { okEl.textContent = `Welcome, ${name}! Account created. Redirecting to login...`; okEl.style.display = 'block'; }

  setTimeout(() => { window.location.href = 'login.html'; }, 1500);
  return false;
}

/* ───────────────────────────────────────────────
   AUTH — LOGIN
   ─────────────────────────────────────────────── */
function loginUser() {
  const emailEl = document.getElementById('loginEmail');
  const passEl  = document.getElementById('loginPassword');
  const errEl   = document.getElementById('formError');

  const email    = emailEl.value.trim();
  const password = passEl.value;

  if (!isValidEmail(email)) {
    showFormError(errEl, 'Please enter a valid email address.');
    return false;
  }
  if (!password) {
    showFormError(errEl, 'Please enter your password.');
    return false;
  }

  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user  = users.find(u => u.email === email && u.password === password);

  if (!user) {
    showFormError(errEl, 'Invalid email or password. Please try again.');
    // Console log failed attempt
    console.warn('%c[My Fashion Store] Failed login attempt for:', 'color:#ef4444;font-weight:bold', email);
    return false;
  }

  // ✅ Log successful login to browser console
  console.log('%c[My Fashion Store] User Logged In:', 'color:#10b981;font-weight:bold;font-size:14px');
  console.table({ name: user.name, email: user.email, loginAt: new Date().toLocaleString() });

  // Store session
  localStorage.setItem('loggedInUser', JSON.stringify({ name: user.name, email: user.email }));

  if (errEl) errEl.style.display = 'none';
  window.location.href = 'index.html';
  return false;
}

/* ───────────────────────────────────────────────
   AUTH — LOGOUT
   ─────────────────────────────────────────────── */
function logoutUser() {
  const user = getLoggedInUser();
  if (user) {
    console.log('%c[My Fashion Store] User Logged Out:', 'color:#f59e0b;font-weight:bold', user.name);
  }
  localStorage.removeItem('loggedInUser');
  window.location.href = 'index.html';
}

function getLoggedInUser() {
  return JSON.parse(localStorage.getItem('loggedInUser') || 'null');
}

function isLoggedIn() {
  return !!getLoggedInUser();
}

/* ───────────────────────────────────────────────
   NAV UPDATE (call on every page)
   ─────────────────────────────────────────────── */
function updateNav() {
  const user = getLoggedInUser();
  const authArea = document.getElementById('navAuth');
  if (!authArea) return;

  if (user) {
    authArea.innerHTML = `
      <span class="nav-user">👋 ${user.name.split(' ')[0]}</span>
      <a href="wishlist.html" id="wishlistBtn">❤️ <span id="wishlistCount" class="badge"></span></a>
      <a href="cart.html" id="cartBtn">🛒 <span id="cartCount" class="badge"></span></a>
      <button onclick="logoutUser()" class="btn-logout">Logout</button>`;
  } else {
    authArea.innerHTML = `
      <a href="wishlist.html" id="wishlistBtn">❤️ <span id="wishlistCount" class="badge"></span></a>
      <a href="cart.html" id="cartBtn">🛒 <span id="cartCount" class="badge"></span></a>
      <div class="nav-auth"><a href="login.html">Login</a><a href="signup.html">Sign Up</a></div>`;
  }
  updateCartBadge();
  updateWishlistBadge();
}

/* ───────────────────────────────────────────────
   AUTH NOTICE on product pages
   ─────────────────────────────────────────────── */
function renderAuthNotice() {
  const notice = document.getElementById('authNotice');
  if (!notice) return;
  if (!isLoggedIn()) {
    notice.style.display = 'block';
    notice.innerHTML = `🔐 Please <a href="login.html">Login</a> or <a href="signup.html">Sign Up</a> to add items to your cart.`;
  } else {
    notice.style.display = 'none';
  }
}

/* ───────────────────────────────────────────────
   CART
   ─────────────────────────────────────────────── */
function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, name, price, emoji) {
  if (!isLoggedIn()) {
    showToast('Please login to add items to cart!', 'error');
    setTimeout(() => window.location.href = 'login.html', 1200);
    return;
  }
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty += 1;
    showToast(`${name} quantity updated in cart!`, 'info');
  } else {
    cart.push({ id, name, price, emoji, qty: 1 });
    showToast(`${name} added to cart!`, 'success');
  }
  saveCart(cart);
  console.log('%c[Cart] Item Added:', 'color:#a855f7;font-weight:bold', name, '| Cart total items:', cart.reduce((s, i) => s + i.qty, 0));
}

function removeFromCart(id) {
  let cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  renderCartPage();
}

function updateQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) return removeFromCart(id);
  saveCart(cart);
  renderCartPage();
}

function updateCartBadge() {
  const cart  = getCart();
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const el    = document.getElementById('cartCount');
  if (!el) return;
  el.textContent = total;
  el.style.display = total > 0 ? 'inline-flex' : 'none';
}

function renderCartPage() {
  const container = document.getElementById('cartItems');
  const summaryEl = document.getElementById('cartSummary');
  if (!container) return;
  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="index.html" class="btn btn-primary" style="margin-top:20px;">Shop Now</a>
      </div>`;
    if (summaryEl) summaryEl.style.display = 'none';
    return;
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  container.innerHTML = cart.map(item => `
    <div class="cart-row" id="cart-${item.id}">
      <div class="cart-thumb">${item.emoji}</div>
      <div class="cart-info">
        <h4>${item.name}</h4>
        <p class="cart-price">₹${item.price.toLocaleString()}</p>
      </div>
      <div class="qty-ctrl">
        <button onclick="updateQty('${item.id}', -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="updateQty('${item.id}', 1)">+</button>
      </div>
      <div class="cart-subtotal">₹${(item.price * item.qty).toLocaleString()}</div>
      <button class="btn-remove" onclick="removeFromCart('${item.id}')">🗑️</button>
    </div>`).join('');

  if (summaryEl) {
    summaryEl.style.display = 'block';
    summaryEl.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row"><span>Subtotal (${cart.reduce((s,i)=>s+i.qty,0)} items)</span><span>₹${subtotal.toLocaleString()}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span class="free-ship">FREE</span>' : '₹' + shipping}</span></div>
      <div class="summary-row total"><span>Total</span><span>₹${total.toLocaleString()}</span></div>
      ${shipping > 0 ? `<p class="shipping-tip">🎉 Add ₹${(1000 - subtotal).toLocaleString()} more for FREE shipping!</p>` : '<p class="shipping-tip">✅ You got FREE shipping!</p>'}
      <a href="checkout.html" class="btn btn-primary" style="width:100%;display:block;text-align:center;margin-top:20px;">Proceed to Checkout →</a>
      <a href="index.html" class="btn btn-outline" style="width:100%;display:block;text-align:center;margin-top:10px;">Continue Shopping</a>`;
  }
}

/* ───────────────────────────────────────────────
   WISHLIST
   ─────────────────────────────────────────────── */
function getWishlist() {
  return JSON.parse(localStorage.getItem('wishlist') || '[]');
}

function saveWishlist(w) {
  localStorage.setItem('wishlist', JSON.stringify(w));
  updateWishlistBadge();
}

function toggleWishlist(id, name, price, emoji) {
  const wl = getWishlist();
  const idx = wl.findIndex(i => i.id === id);
  const btn = document.querySelector(`[data-wishlist="${id}"]`);
  if (idx > -1) {
    wl.splice(idx, 1);
    showToast(`${name} removed from wishlist`, 'info');
    if (btn) btn.textContent = '🤍';
  } else {
    wl.push({ id, name, price, emoji });
    showToast(`${name} added to wishlist!`, 'wishlist');
    if (btn) btn.textContent = '❤️';
  }
  saveWishlist(wl);
}

function isWishlisted(id) {
  return getWishlist().some(i => i.id === id);
}

function updateWishlistBadge() {
  const wl  = getWishlist();
  const el  = document.getElementById('wishlistCount');
  if (!el) return;
  el.textContent = wl.length;
  el.style.display = wl.length > 0 ? 'inline-flex' : 'none';
}

function renderWishlistPage() {
  const container = document.getElementById('wishlistItems');
  if (!container) return;
  const wl = getWishlist();

  if (wl.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🤍</div>
        <h3>Your wishlist is empty</h3>
        <p>Save your favourite items and come back later.</p>
        <a href="index.html" class="btn btn-primary" style="margin-top:20px;">Explore Products</a>
      </div>`;
    return;
  }

  container.innerHTML = `<div class="products">${wl.map(item => `
    <div class="card">
      <div class="card-img">${item.emoji}</div>
      <div class="card-body">
        <h3>${item.name}</h3>
        <div class="card-footer" style="margin-bottom:10px;">
          <span class="price">₹${item.price.toLocaleString()}</span>
        </div>
        <button class="btn-cart" onclick="addToCart('${item.id}','${item.name}',${item.price},'${item.emoji}')">🛒 Add to Cart</button>
        <button class="btn-remove-wl" onclick="removeFromWishlist('${item.id}')">Remove ❌</button>
      </div>
    </div>`).join('')}
  </div>`;
}

function removeFromWishlist(id) {
  const wl = getWishlist().filter(i => i.id !== id);
  saveWishlist(wl);
  renderWishlistPage();
}

/* ───────────────────────────────────────────────
   SEARCH
   ─────────────────────────────────────────────── */
function initSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  input.addEventListener('input', function () {
    const q = this.value.toLowerCase().trim();
    const cards = document.querySelectorAll('.product-card-wrap');
    let visible = 0;
    cards.forEach(card => {
      const name = card.getAttribute('data-name').toLowerCase();
      const matches = name.includes(q);
      card.style.display = matches ? '' : 'none';
      if (matches) visible++;
    });
    const noRes = document.getElementById('noResults');
    if (noRes) noRes.style.display = visible === 0 ? 'block' : 'none';
  });
}

/* ───────────────────────────────────────────────
   CHECKOUT
   ─────────────────────────────────────────────── */
function renderCheckoutSummary() {
  const el = document.getElementById('checkoutSummary');
  if (!el) return;
  const cart = getCart();
  if (cart.length === 0) {
    window.location.href = 'cart.html';
    return;
  }
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping  = subtotal > 999 ? 0 : 99;
  const total     = subtotal + shipping;

  el.innerHTML = `
    <h3>Order Summary</h3>
    <div class="checkout-items">${cart.map(i => `
      <div class="checkout-item">
        <span>${i.emoji} ${i.name} × ${i.qty}</span>
        <span>₹${(i.price * i.qty).toLocaleString()}</span>
      </div>`).join('')}
    </div>
    <div class="summary-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString()}</span></div>
    <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : '₹' + shipping}</span></div>
    <div class="summary-row total"><span>Total</span><span>₹${total.toLocaleString()}</span></div>`;
}

function placeOrder() {
  const fields = ['fullName', 'phone', 'address', 'city', 'pincode', 'state'];
  const errEl = document.getElementById('checkoutError');
  let valid = true;

  fields.forEach(f => {
    const el = document.getElementById(f);
    const val = el ? el.value.trim() : '';
    if (!val) {
      if (el) el.classList.add('input-error');
      valid = false;
    } else {
      if (el) el.classList.remove('input-error');
    }
  });

  const phone = document.getElementById('phone');
  if (phone && !/^\d{10}$/.test(phone.value.trim())) {
    phone.classList.add('input-error');
    valid = false;
  }
  const pin = document.getElementById('pincode');
  if (pin && !/^\d{6}$/.test(pin.value.trim())) {
    pin.classList.add('input-error');
    valid = false;
  }

  if (!valid) {
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'Please fill all fields correctly.'; }
    return false;
  }

  const cart = getCart();
  const user = getLoggedInUser();
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping  = subtotal > 999 ? 0 : 99;
  const total     = subtotal + shipping;

  const order = {
    id: 'ORD-' + Date.now(),
    user: user ? user.name : 'Guest',
    items: cart,
    total,
    address: document.getElementById('address').value,
    city: document.getElementById('city').value,
    placedAt: new Date().toLocaleString()
  };

  // Log order to console
  console.log('%c[Order Placed] 🎉', 'color:#10b981;font-weight:bold;font-size:16px');
  console.table(order);

  // Save order, clear cart
  const orders = JSON.parse(localStorage.getItem('orders') || '[]');
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
  localStorage.removeItem('cart');
  updateCartBadge();

  // Show success
  const form = document.getElementById('checkoutForm');
  const success = document.getElementById('orderSuccess');
  if (form) form.style.display = 'none';
  if (success) {
    success.style.display = 'block';
    success.querySelector('#orderID').textContent = order.id;
    success.querySelector('#orderTotal').textContent = '₹' + total.toLocaleString();
  }
  return false;
}

/* ───────────────────────────────────────────────
   HELPERS
   ─────────────────────────────────────────────── */
function isValidEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

function showFormError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  const okEl = document.getElementById('formSuccess');
  if (okEl) okEl.style.display = 'none';
}

/* ───────────────────────────────────────────────
   INIT — runs on every page
   ─────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  updateNav();
  renderAuthNotice();
  initSearch();
  renderCartPage();
  renderWishlistPage();
  renderCheckoutSummary();

  // Mark active nav link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  // Set wish heart state on product pages
  document.querySelectorAll('[data-wishlist]').forEach(btn => {
    const id = btn.getAttribute('data-wishlist');
    btn.textContent = isWishlisted(id) ? '❤️' : '🤍';
  });
});