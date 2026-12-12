const form = document.getElementById('authForm');
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const nameField = document.getElementById('nameField');
const confirmField = document.getElementById('confirmField');
const message = document.getElementById('authMessage');
let mode = 'login';

function setMode(nextMode) {
  mode = nextMode;
  const signup = mode === 'signup';
  loginTab.classList.toggle('active', !signup);
  signupTab.classList.toggle('active', signup);
  nameField.hidden = !signup;
  confirmField.hidden = !signup;
  document.getElementById('fullName').required = signup;
  document.getElementById('confirmPassword').required = signup;
  document.getElementById('password').autocomplete = signup ? 'new-password' : 'current-password';
  document.getElementById('submitAuth').textContent = signup ? 'CREATE ACCOUNT' : 'LOGIN';
  message.textContent = '';
}
loginTab.addEventListener('click', () => setMode('login'));
signupTab.addEventListener('click', () => setMode('signup'));

form.addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('email').value.trim().toLowerCase();
  const password = document.getElementById('password').value;
  const accounts = JSON.parse(localStorage.getItem('alizarAccounts') || '{}');

  if (mode === 'signup') {
    const name = document.getElementById('fullName').value.trim();
    const confirm = document.getElementById('confirmPassword').value;
    if (password !== confirm) { message.textContent = 'Passwords do not match.'; return; }
    if (accounts[email]) { message.textContent = 'An account with this email already exists.'; return; }
    accounts[email] = { name, password };
    localStorage.setItem('alizarAccounts', JSON.stringify(accounts));
    localStorage.setItem('alizarCurrentUser', name);
  } else {
    if (!accounts[email] || accounts[email].password !== password) {
      message.textContent = 'Incorrect email or password. Please try again or sign up.';
      return;
    }
    localStorage.setItem('alizarCurrentUser', accounts[email].name);
  }

  const next = new URLSearchParams(window.location.search).get('next');
  window.location.href = next === 'checkout' ? 'index.html?checkout=1' : 'index.html';
});
