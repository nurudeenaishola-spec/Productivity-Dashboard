// Interactive Particle Background, Live Clock, Dynamic Notifications & PWA Registration
const canvas = document.createElement('canvas');
canvas.className = 'fixed inset-0 pointer-events-none z-0 opacity-40';
document.body.appendChild(canvas);

const ctx = canvas.getContext('2d');
let particles = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

for (let i = 0; i < 40; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2 + 1,
    dx: (Math.random() - 0.5) * 0.5,
    dy: (Math.random() - 0.5) * 0.5
  });
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(168, 85, 247, 0.5)';

  particles.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    p.x += p.dx;
    p.y += p.dy;

    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
  });

  requestAnimationFrame(animate);
}
animate();

if (window.lucide) lucide.createIcons();

// Live Digital Clock Function
function updateClock() {
  const clockElement = document.getElementById('live-clock');
  const dateElement = document.getElementById('live-date');
  const now = new Date();
  if (clockElement) clockElement.textContent = now.toLocaleTimeString();
  if (dateElement) {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    dateElement.textContent = now.toLocaleDateString('en-US', options);
  }
}

setInterval(updateClock, 1000);
updateClock();

// Dynamic Greeting & Name Storage Logic
function updateGreeting() {
  const hour = new Date().getHours();
  const greetingElement = document.getElementById('greeting-text');
  if (!greetingElement) return;

  if (hour >= 5 && hour < 12) {
    greetingElement.textContent = 'Good Morning,';
  } else if (hour >= 12 && hour < 17) {
    greetingElement.textContent = 'Good Afternoon,';
  } else {
    greetingElement.textContent = 'Good Evening,';
  }
}

function loadUserName() {
  const savedName = localStorage.getItem('apex_user_name');
  const nameDisplay = document.getElementById('user-name-display');
  const params = new URLSearchParams(window.location.search);
  const isDemo = params.get('demo') === '1' || localStorage.getItem('apex_guest_mode') === 'true';

  if (savedName) {
    if (nameDisplay) nameDisplay.textContent = savedName;
  } else if (isDemo) {
    localStorage.setItem('apex_user_name', 'Scholar');
    if (nameDisplay) nameDisplay.textContent = 'Scholar';
  } else if (localStorage.getItem('apex_is_logged_in') === 'true') {
    window.openNameModal();
  }
}

window.openNameModal = function() {
  const modal = document.getElementById('name-modal');
  const input = document.getElementById('name-input');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (input) {
      input.value = localStorage.getItem('apex_user_name') || '';
      input.focus();
    }
  }
};

window.saveUserName = function() {
  const input = document.getElementById('name-input');
  const modal = document.getElementById('name-modal');
  const nameDisplay = document.getElementById('user-name-display');

  if (input && input.value.trim() !== '') {
    const formattedName = input.value.trim();
    localStorage.setItem('apex_user_name', formattedName);
    if (nameDisplay) nameDisplay.textContent = formattedName;
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }
};

// Dynamic Notification Center populated from real user state
window.refreshNotifications = function() {
  const listEl = document.getElementById('notification-list');
  const badgeEl = document.getElementById('notification-badge');
  if (!listEl) return;

  const alerts = [];

  try {
    const tasks = JSON.parse(localStorage.getItem('apex_tasks') || '[]');
    const pendingHigh = tasks.filter((t) => !t.completed && t.priority === 'High');
    const pendingAll = tasks.filter((t) => !t.completed);
    if (pendingHigh.length > 0) {
      alerts.push({
        icon: 'alert-circle',
        style: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
        text: `${pendingHigh.length} high-priority task${pendingHigh.length > 1 ? 's' : ''} waiting: "${pendingHigh[0].title}"`
      });
    } else if (pendingAll.length > 0) {
      alerts.push({
        icon: 'check-square',
        style: 'bg-purple-500/10 border-purple-500/20 text-purple-300',
        text: `${pendingAll.length} task${pendingAll.length > 1 ? 's' : ''} remaining today.`
      });
    }
  } catch (e) {}

  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const events = JSON.parse(localStorage.getItem('apex_schedule') || '[]').filter((ev) => ev.date === todayStr);
    if (events.length > 0) {
      events.sort((a, b) => a.startTime.localeCompare(b.startTime));
      alerts.push({
        icon: 'calendar',
        style: 'bg-sky-500/10 border-sky-500/20 text-sky-300',
        text: `Today's schedule has ${events.length} event${events.length > 1 ? 's' : ''} (next: ${events[0].title} at ${events[0].startTime}).`
      });
    }
  } catch (e) {}

  try {
    const streak = JSON.parse(localStorage.getItem('apex_daily_streak_v1') || '{}');
    if (streak.count) {
      alerts.push({
        icon: 'flame',
        style: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
        text: `Active study streak: ${streak.count} ${streak.count === 1 ? 'day' : 'days'}! Keep momentum going.`
      });
    }
  } catch (e) {}

  if (alerts.length === 0) {
    alerts.push({
      icon: 'sparkles',
      style: 'bg-purple-500/10 border-purple-500/20 text-purple-300',
      text: 'You are all caught up! Add a task or focus timer to begin.'
    });
  }

  listEl.innerHTML = '';
  alerts.forEach((item) => {
    const row = document.createElement('div');
    row.className = `p-2.5 rounded-lg border flex items-start gap-2 ${item.style}`;
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', item.icon);
    icon.className = 'w-4 h-4 shrink-0 mt-0.5';
    const span = document.createElement('span');
    span.textContent = item.text;
    row.appendChild(icon);
    row.appendChild(span);
    listEl.appendChild(row);
  });

  if (badgeEl) {
    badgeEl.textContent = String(alerts.length);
  }
  if (window.lucide) lucide.createIcons();
};

window.toggleMobileMenu = function() {
  const modal = document.getElementById('mobile-nav-modal');
  if (modal) {
    modal.classList.toggle('hidden');
    modal.classList.toggle('flex');
  }
};

window.toggleAccountPanel = function() {
  const panel = document.getElementById('account-panel');
  if (panel) {
    panel.classList.toggle('-translate-x-full');
  }
};

window.toggleNotificationCenter = function() {
  const center = document.getElementById('notification-center');
  if (center) {
    window.refreshNotifications();
    center.classList.toggle('hidden');
  }
};

// PWA Install & Service Worker Registration
let deferredPrompt;
const downloadBtn = document.getElementById('download-app-btn');
const downloadCard = document.getElementById('download-app-card');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if (downloadCard) downloadCard.style.display = 'flex';
});

if (downloadBtn) {
  downloadBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    } else {
      alert('To install: Click your browser menu (⋮) and select "Install App" or "Add to Home Screen".');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateGreeting();
  loadUserName();
  window.refreshNotifications();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW registration skipped:', err));
  }
});