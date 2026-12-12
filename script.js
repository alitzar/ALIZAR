const products = [
  'Midnight Noir','Ocean Blue','Urban Legend','Royal Oud','Cedar & Smoke','Fresh Impact',
  'Dark Leather','Golden Hour','Aqua Force','Velvet Woods','Silver Edge','Amber Night',
  'Wild Spirit','Classic Homme','Blue Horizon','Musk Reserve','Deep Forest','Sapphire',
  'Black Edition','Citrus Rush','Noir Intense','Pure Confidence','Executive','Legacy'
];
const prices = [899,799,849,1099,999,749,950,899,799,1050,899,999,850,799,899,1099,950,899,1199,749,1099,899,999,1199];
let cart = [];
const productGrid = document.getElementById('productGrid');
const cartPanel = document.getElementById('cartPanel');
const overlay = document.getElementById('overlay');
const checkoutModal = document.getElementById('checkoutModal');
const money = value => '₱' + value.toLocaleString('en-PH', {minimumFractionDigits:2, maximumFractionDigits:2});

function showProducts() {
  productGrid.innerHTML = products.map((name, i) => `
    <article class="product-card">
      <div class="product-photo"><img src="images/perfume${String(i + 1).padStart(2, '0')}.jpg" alt="${name} men's perfume" loading="lazy"></div>
      <div class="product-info"><h3>${name}</h3><p>Men's Eau de Parfum · 100ml</p>
        <div class="product-bottom"><span class="price">${money(prices[i])}</span><button class="add-button" onclick="addToCart(${i})">ADD TO CART +</button></div>
      </div>
    </article>`).join('');
}
function addToCart(index) {
  const item = cart.find(product => product.id === index);
  if (item) item.quantity++;
  else cart.push({id:index, quantity:1});
  updateCart();
}
function changeQuantity(index, amount) {
  const item = cart.find(product => product.id === index);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(product => product.id !== index);
  updateCart();
}
function removeItem(index) { cart = cart.filter(product => product.id !== index); updateCart(); }
function getTotal() { return cart.reduce((sum, item) => sum + prices[item.id] * item.quantity, 0); }
function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = money(getTotal());
  document.getElementById('checkoutTotal').textContent = money(getTotal());
  const cartItems = document.getElementById('cartItems');
  if (!cart.length) { cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>'; return; }
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-row"><img src="images/perfume${String(item.id + 1).padStart(2, '0')}.jpg" alt="${products[item.id]}">
      <div><h4>${products[item.id]}</h4><small>${money(prices[item.id])}</small>
        <div class="quantity"><button onclick="changeQuantity(${item.id}, -1)">−</button><span>${item.quantity}</span><button onclick="changeQuantity(${item.id}, 1)">+</button></div>
      </div><button class="remove-button" onclick="removeItem(${item.id})">Remove</button>
    </div>`).join('');
}
function openCart() { cartPanel.classList.add('open'); overlay.classList.add('show'); }
function closeCart() { cartPanel.classList.remove('open'); overlay.classList.remove('show'); }
document.getElementById('openCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
document.getElementById('checkoutButton').addEventListener('click', () => {
  if (!cart.length) { alert('Your cart is empty. Add a perfume first.'); return; }
  if (!localStorage.getItem('alizarCurrentUser')) {
    openAccountPopup('login', true);
    return;
  }
  closeCart(); checkoutModal.classList.add('show');
});
document.getElementById('closeCheckout').addEventListener('click', () => checkoutModal.classList.remove('show'));
const paymentMethod = document.getElementById('paymentMethod');
const walletDetails = document.getElementById('walletDetails');
const senderWallet = document.getElementById('senderWallet');
function updatePaymentFields() {
  const method = paymentMethod.value;
  const isWallet = method === 'GCash' || method === 'Maya';
  walletDetails.hidden = !isWallet;
  senderWallet.required = isWallet;
  document.getElementById('paymentNote').textContent = isWallet ? 'Enter the e-wallet number you used to send your payment.' : 'Pay in cash when your order is delivered.';
  if (isWallet) document.getElementById('walletLabel').textContent = 'Payment through ' + method;
}
paymentMethod.addEventListener('change', updatePaymentFields);
updatePaymentFields();

document.getElementById('checkoutForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!cart.length) return;
  const form = new FormData(event.target);
  const payment = form.get('payment');
  const order = {
    orderNumber: 'ALZ' + Date.now(), customerName: form.get('customerName'),
    phone: form.get('phone'), address: form.get('address'), payment,
    senderWallet: form.get('senderWallet') || '',
    items: cart.map(item => ({name: products[item.id], quantity: item.quantity, price: prices[item.id]})),
    total: getTotal(), date: new Date().toISOString()
  };
  const orders = JSON.parse(localStorage.getItem('alizarOrders') || '[]');
  orders.push(order); localStorage.setItem('alizarOrders', JSON.stringify(orders));
  alert(`Thank you, ${order.customerName}!\nYour order ${order.orderNumber} has been received.\nPayment method: ${payment}\nOrder total: ${money(order.total)}\n\nWe will contact you using ${order.phone} to confirm your order.`);
  cart = []; updateCart(); event.target.reset(); updatePaymentFields(); checkoutModal.classList.remove('show');
});
const accountLink = document.getElementById('accountLink');
const logoutButton = document.getElementById('logoutButton');
const accountOverlay = document.getElementById('accountOverlay');
const popupForm = document.getElementById('popupAuthForm');
let popupMode = 'login';
let checkoutAfterLogin = false;

function updateAccountLink() {
  const user = localStorage.getItem('alizarCurrentUser');
  accountLink.textContent = user ? 'Hi, ' + user : 'Login / Sign Up';
  logoutButton.hidden = !user;
}
function openAccountPopup(mode = 'login', fromCheckout = false) {
  popupMode = mode;
  checkoutAfterLogin = fromCheckout;
  setPopupMode(mode);
  document.getElementById('popupAuthMessage').textContent = '';
  accountOverlay.classList.add('show');
  accountOverlay.setAttribute('aria-hidden', 'false');
}
function closeAccountPopup() {
  accountOverlay.classList.remove('show');
  accountOverlay.setAttribute('aria-hidden', 'true');
}
function setPopupMode(mode) {
  popupMode = mode;
  const signup = mode === 'signup';
  document.getElementById('popupLoginTab').classList.toggle('active', !signup);
  document.getElementById('popupSignupTab').classList.toggle('active', signup);
  document.getElementById('popupNameField').hidden = !signup;
  document.getElementById('popupConfirmField').hidden = !signup;
  popupForm.elements.fullName.required = signup;
  popupForm.elements.confirmPassword.required = signup;
  popupForm.elements.password.autocomplete = signup ? 'new-password' : 'current-password';
  document.getElementById('popupAuthSubmit').textContent = signup ? 'CREATE ACCOUNT' : 'LOGIN';
  document.getElementById('popupAuthMessage').textContent = '';
}
accountLink.addEventListener('click', event => {
  event.preventDefault();
  if (!localStorage.getItem('alizarCurrentUser')) openAccountPopup('login');
});
document.getElementById('popupLoginTab').addEventListener('click', () => setPopupMode('login'));
document.getElementById('popupSignupTab').addEventListener('click', () => setPopupMode('signup'));
document.getElementById('accountPopupClose').addEventListener('click', closeAccountPopup);
document.getElementById('popupBackShopping').addEventListener('click', closeAccountPopup);
document.getElementById('popupBrand').addEventListener('click', closeAccountPopup);
accountOverlay.addEventListener('click', event => {
  if (event.target === accountOverlay) closeAccountPopup();
});
logoutButton.addEventListener('click', () => {
  localStorage.removeItem('alizarCurrentUser');
  updateAccountLink();
});

popupForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(popupForm);
  const email = String(data.get('email')).trim().toLowerCase();
  const password = String(data.get('password'));
  const accounts = JSON.parse(localStorage.getItem('alizarAccounts') || '{}');
  const message = document.getElementById('popupAuthMessage');

  if (popupMode === 'signup') {
    const name = String(data.get('fullName')).trim();
    if (password !== data.get('confirmPassword')) {
      message.textContent = 'Passwords do not match.';
      return;
    }
    if (accounts[email]) {
      message.textContent = 'An account with this email already exists.';
      return;
    }
    accounts[email] = {name, password};
    localStorage.setItem('alizarAccounts', JSON.stringify(accounts));
    localStorage.setItem('alizarCurrentUser', name);
  } else {
    if (!accounts[email] || accounts[email].password !== password) {
      message.textContent = 'Incorrect email or password. Please try again or sign up.';
      return;
    }
    localStorage.setItem('alizarCurrentUser', accounts[email].name);
  }

  closeAccountPopup();
  updateAccountLink();
  popupForm.reset();
  if (checkoutAfterLogin) {
    checkoutAfterLogin = false;
    closeCart();
    checkoutModal.classList.add('show');
  }
});
updateAccountLink();

showProducts();
updateCart();
