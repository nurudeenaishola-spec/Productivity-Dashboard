// Apex Space Authentication & Guest Demo Controller
// Uses SHA-256 hashing via Web Crypto API for local credential storage (no plaintext passwords).

const authScreen = document.getElementById('auth-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const signInBtn = document.getElementById('sign-in-btn');
const guestDemoBtn = document.getElementById('guest-demo-btn');
const googleBtn = document.getElementById('google-btn');
const appleBtn = document.getElementById('apple-btn');
const logoutBtn = document.getElementById('logout-btn');
const togglePasswordBtn = document.getElementById('toggle-password-btn');
const eyeIcon = document.getElementById('eye-icon');
const authFeedback = document.getElementById('auth-feedback');

const tabSignIn = document.getElementById('tab-signin');
const tabSignUp = document.getElementById('tab-signup');
const forgotContainer = document.getElementById('forgot-container');
const forgotPasswordBtn = document.getElementById('forgot-password-btn');
const switchToSignUpBtn = document.getElementById('switch-to-signup');
const bottomToggleText = document.getElementById('bottom-toggle-text');

let isSignUpMode = false;

export async function hashPassword(password) {
  const input = String(password || '');
  if (window.crypto && window.crypto.subtle) {
    const encoded = new TextEncoder().encode('apex-space-v1:' + input);
    const buf = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if running in an insecure non-localhost context
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 'fnv_' + (hash >>> 0).toString(16);
}
window.hashApexPassword = hashPassword;

function showAuthFeedback(message, isError = true) {
  if (!authFeedback) {
    if (message) alert(message);
    return;
  }
  if (!message) {
    authFeedback.classList.add('hidden');
    authFeedback.textContent = '';
    return;
  }
  authFeedback.textContent = message;
  authFeedback.classList.remove('hidden', 'text-rose-300', 'bg-rose-500/10', 'border-rose-500/30', 'text-emerald-300', 'bg-emerald-500/10', 'border-emerald-500/30');
  if (isError) {
    authFeedback.classList.add('text-rose-300', 'bg-rose-500/10', 'border-rose-500/30');
  } else {
    authFeedback.classList.add('text-emerald-300', 'bg-emerald-500/10', 'border-emerald-500/30');
  }
}

function enterDashboard({ isGuest = false } = {}) {
  if (isGuest && !localStorage.getItem('apex_user_name')) {
    localStorage.setItem('apex_user_name', 'Scholar');
  }
  if (authScreen) authScreen.classList.add('hidden');
  if (dashboardScreen) {
    dashboardScreen.classList.remove('hidden');
    dashboardScreen.classList.add('flex');
  }
  const nameDisplay = document.getElementById('user-name-display');
  const savedName = localStorage.getItem('apex_user_name');
  if (nameDisplay && savedName) {
    nameDisplay.textContent = savedName;
  }
  if (typeof window.refreshNotifications === 'function') {
    window.refreshNotifications();
  }
  if (typeof window.updateSidebarProductivityScore === 'function') {
    window.updateSidebarProductivityScore();
  }
  if (window.lucide) window.lucide.createIcons();
}

function setAuthMode(signUp) {
  isSignUpMode = signUp;
  showAuthFeedback('');

  if (isSignUpMode) {
    tabSignUp?.classList.add('text-white', 'border-b-2', 'border-purple-400');
    tabSignUp?.classList.remove('text-slate-400');
    tabSignIn?.classList.remove('text-white', 'border-b-2', 'border-purple-400');
    tabSignIn?.classList.add('text-slate-400');
    if (signInBtn) signInBtn.textContent = 'Create Account';
    forgotContainer?.classList.add('hidden');
    if (bottomToggleText) {
      bottomToggleText.innerHTML = 'Already have an account? <button id="switch-to-signin" type="button" class="text-white font-semibold hover:underline cursor-pointer">Sign in</button>';
      document.getElementById('switch-to-signin')?.addEventListener('click', () => setAuthMode(false));
    }
  } else {
    tabSignIn?.classList.add('text-white', 'border-b-2', 'border-purple-400');
    tabSignIn?.classList.remove('text-slate-400');
    tabSignUp?.classList.remove('text-white', 'border-b-2', 'border-purple-400');
    tabSignUp?.classList.add('text-slate-400');
    if (signInBtn) signInBtn.textContent = 'Sign In';
    forgotContainer?.classList.remove('hidden');
    if (bottomToggleText) {
      bottomToggleText.innerHTML = 'Don\'t have an account? <button id="switch-to-signup" type="button" class="text-white font-semibold hover:underline cursor-pointer">Sign up</button>';
      document.getElementById('switch-to-signup')?.addEventListener('click', () => setAuthMode(true));
    }
  }
}

tabSignIn?.addEventListener('click', () => setAuthMode(false));
tabSignUp?.addEventListener('click', () => setAuthMode(true));
switchToSignUpBtn?.addEventListener('click', () => setAuthMode(true));

togglePasswordBtn?.addEventListener('click', () => {
  if (!passwordInput) return;
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  if (eyeIcon) {
    eyeIcon.setAttribute('data-lucide', isHidden ? 'eye-off' : 'eye');
    if (window.lucide) window.lucide.createIcons();
  }
});

signInBtn?.addEventListener('click', async () => {
  const email = (emailInput?.value || '').trim().toLowerCase();
  const password = passwordInput?.value || '';

  if (!email || !email.includes('@')) {
    showAuthFeedback('Please enter a valid email address.');
    return;
  }
  if (password.length < 4) {
    showAuthFeedback('Password must be at least 4 characters.');
    return;
  }

  const hashed = await hashPassword(password);
  const storedEmail = localStorage.getItem('apex_user_email');
  const storedHash = localStorage.getItem('apex_user_password_hash');

  if (isSignUpMode || !storedEmail || !storedHash) {
    localStorage.setItem('apex_user_email', email);
    localStorage.setItem('apex_user_password_hash', hashed);
    localStorage.removeItem('apex_user_password');
    localStorage.setItem('apex_is_logged_in', 'true');
    if (!localStorage.getItem('apex_user_name')) {
      const derived = email.split('@')[0].replace(/[._-]+/g, ' ');
      localStorage.setItem('apex_user_name', derived.charAt(0).toUpperCase() + derived.slice(1));
    }
    enterDashboard();
    return;
  }

  if (email === storedEmail && hashed === storedHash) {
    localStorage.setItem('apex_is_logged_in', 'true');
    enterDashboard();
  } else {
    showAuthFeedback('Invalid email or password. Try Sign Up or Continue as Guest.');
  }
});

guestDemoBtn?.addEventListener('click', () => {
  localStorage.setItem('apex_is_logged_in', 'true');
  localStorage.setItem('apex_guest_mode', 'true');
  enterDashboard({ isGuest: true });
});

function enterOAuthDemo(providerLabel) {
  localStorage.setItem('apex_is_logged_in', 'true');
  localStorage.setItem('apex_guest_mode', 'true');
  if (!localStorage.getItem('apex_user_name')) {
    localStorage.setItem('apex_user_name', providerLabel + ' Scholar');
  }
  enterDashboard({ isGuest: true });
}

googleBtn?.addEventListener('click', () => enterOAuthDemo('Google'));
appleBtn?.addEventListener('click', () => enterOAuthDemo('Apple'));

forgotPasswordBtn?.addEventListener('click', async (e) => {
  e.preventDefault();
  const storedEmail = localStorage.getItem('apex_user_email');
  if (!storedEmail) {
    showAuthFeedback('No local account found yet — switch to Sign Up or Continue as Guest.', false);
    return;
  }
  const newPass = prompt(`Reset local password for ${storedEmail} (min 4 characters):`);
  if (!newPass || newPass.trim().length < 4) return;
  const newHash = await hashPassword(newPass.trim());
  localStorage.setItem('apex_user_password_hash', newHash);
  showAuthFeedback('Password updated! You can now sign in.', false);
});

logoutBtn?.addEventListener('click', () => {
  localStorage.removeItem('apex_is_logged_in');
  localStorage.removeItem('apex_guest_mode');
  if (dashboardScreen) {
    dashboardScreen.classList.add('hidden');
    dashboardScreen.classList.remove('flex');
  }
  document.getElementById('mobile-nav-modal')?.classList.add('hidden');
  document.getElementById('mobile-nav-modal')?.classList.remove('flex');
  if (authScreen) authScreen.classList.remove('hidden');
});

// Boot check: support ?demo=1 or persisted login session
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const isDemoQuery = params.get('demo') === '1' || params.get('guest') === '1';
  if (isDemoQuery || localStorage.getItem('apex_is_logged_in') === 'true') {
    enterDashboard({ isGuest: isDemoQuery || localStorage.getItem('apex_guest_mode') === 'true' });
  }
});
