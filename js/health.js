// Health Management Module
const HEALTH_STORAGE_KEY = 'apex_health_data';

const defaultHealthData = {
  water: 0,         // Goal: 8 cups
  steps: 0,         // Goal: 6000 steps
  mood: 'Not checked in',
  moodEmoji: ''
};

let eyeTimerInterval = null;
let eyeTimerSeconds = 1200; // 20 minutes (1200 seconds)
let isEyeTimerRunning = false;

function getHealthData() {
  const stored = localStorage.getItem(HEALTH_STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(HEALTH_STORAGE_KEY, JSON.stringify(defaultHealthData));
    return defaultHealthData;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return defaultHealthData;
  }
}

function saveHealthData(data) {
  localStorage.setItem(HEALTH_STORAGE_KEY, JSON.stringify(data));
  renderHealthWidget();
}

// Render Health Progress
window.renderHealthWidget = function() {
  const data = getHealthData();

  // Update Hydration
  const waterText = document.getElementById('water-count-text');
  const waterBar = document.getElementById('water-bar');
  if (waterText && waterBar) {
    waterText.textContent = `${data.water}/8 Cups`;
    const waterPercent = Math.min((data.water / 8) * 100, 100);
    waterBar.style.width = `${waterPercent}%`;
  }

  // Update Steps
  const stepText = document.getElementById('step-count-text');
  const stepBar = document.getElementById('step-bar');
  if (stepText && stepBar) {
    stepText.textContent = `${(data.steps / 1000).toFixed(1)}k/6k Steps`;
    const stepPercent = Math.min((data.steps / 6000) * 100, 100);
    stepBar.style.width = `${stepPercent}%`;
  }

  // Update Mood
  const moodText = document.getElementById('current-mood-text');
  if (moodText) {
    moodText.textContent = data.moodEmoji ? `${data.moodEmoji} ${data.mood}` : data.mood;
  }

  if (window.lucide) lucide.createIcons();
};

// 1-Tap Hydration Log
window.addWater = function() {
  const data = getHealthData();
  data.water = Math.min(data.water + 1, 12);
  saveHealthData(data);
};

// 1-Tap Movement / Steps Log
window.addSteps = function(count = 1000) {
  const data = getHealthData();
  data.steps += count;
  saveHealthData(data);
};

// Minimalist Mood Check-in
window.setMood = function(mood, emoji) {
  const data = getHealthData();
  data.mood = mood;
  data.moodEmoji = emoji;
  saveHealthData(data);
};

// Reset Daily Progress
window.resetHealthData = function() {
  localStorage.setItem(HEALTH_STORAGE_KEY, JSON.stringify(defaultHealthData));
  renderHealthWidget();
};

// 20-20-20 Rule Break Timer Logic
window.toggleEyeTimer = function() {
  const btn = document.getElementById('eye-timer-btn');
  if (isEyeTimerRunning) {
    clearInterval(eyeTimerInterval);
    isEyeTimerRunning = false;
    if (btn) btn.textContent = 'Start Timer';
  } else {
    isEyeTimerRunning = true;
    if (btn) btn.textContent = 'Pause';
    eyeTimerInterval = setInterval(() => {
      eyeTimerSeconds--;
      updateEyeTimerDisplay();

      if (eyeTimerSeconds <= 0) {
        clearInterval(eyeTimerInterval);
        isEyeTimerRunning = false;
        eyeTimerSeconds = 1200;
        if (btn) btn.textContent = 'Start Timer';
        
        // Non-invasive alert
        if (Notification.permission === 'granted') {
          new Notification('Health Check: 20-20-20 Rule', {
            body: 'Look at something 20 feet away for 20 seconds & check your posture!'
          });
        } else {
          alert('👀 Time for a break! Look at something 20 feet away for 20 seconds and straighten your posture.');
        }
      }
    }, 1000);
  }
};

function updateEyeTimerDisplay() {
  const display = document.getElementById('eye-timer-display');
  if (!display) return;
  const mins = Math.floor(eyeTimerSeconds / 60);
  const secs = eyeTimerSeconds % 60;
  display.textContent = `Next break in ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Quick Posture Reminder Check
window.checkPosture = function() {
  alert('🧘 Posture Check: Drop your shoulders, uncross your legs, and align your neck with your spine!');
};
// Init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', window.renderHealthWidget);
} else {
  window.renderHealthWidget();
}