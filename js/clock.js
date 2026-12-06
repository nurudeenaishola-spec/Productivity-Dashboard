let timerInterval = null;
let totalSeconds = 0;
let remainingSeconds = 0;
let isPaused = false;
let audioContext = null;

// Request Desktop Notifications Permission on page load
if ("Notification" in window && Notification.permission === "default") {
  Notification.requestPermission();
}

// Web Audio API Alarm Sound Synthesizer
function playAlarmSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    audioContext = new AudioContext();

    // Play 3 rhythmic beeps
    [0, 0.3, 0.6].forEach((delay) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioContext.currentTime + delay); // A5 note

      gain.gain.setValueAtTime(0.3, audioContext.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + delay + 0.2);

      osc.connect(gain);
      gain.connect(audioContext.destination);

      osc.start(audioContext.currentTime + delay);
      osc.stop(audioContext.currentTime + delay + 0.25);
    });
  } catch (err) {
    console.error("Audio playback error:", err);
  }
}

// Trigger Native Browser Notification
function triggerNotification(label) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("⏰ Timer Complete!", {
      body: label ? `Your schedule task "${label}" time is up!` : "Your set time has expired.",
      icon: "/favicon.ico"
    });
  }
}

// Format seconds to HH:MM:SS
function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');

  return `${hh}:${mm}:${ss}`;
}

window.startTimer = function() {
  if (isPaused) {
    // Resume from paused state
    isPaused = false;
    runTimerCountdown();
    toggleButtons(true);
    return;
  }

  const h = parseInt(document.getElementById('timer-hours')?.value || '0', 10);
  const m = parseInt(document.getElementById('timer-mins')?.value || '0', 10);
  const s = parseInt(document.getElementById('timer-secs')?.value || '0', 10);

  totalSeconds = (h * 3600) + (m * 60) + s;

  if (totalSeconds <= 0) {
    alert("Please enter a valid time greater than 0 seconds.");
    return;
  }

  remainingSeconds = totalSeconds;
  
  // Hide inputs, show display countdown
  document.getElementById('timer-input-container')?.classList.add('hidden');
  updateDisplay();
  toggleButtons(true);
  runTimerCountdown();
};

function runTimerCountdown() {
  clearInterval(timerInterval);
  
  const statusBadge = document.getElementById('timer-status-badge');
  if (statusBadge) {
    statusBadge.innerText = "Running";
    statusBadge.className = "text-[10px] font-medium text-purple-300 bg-purple-600/30 px-2 py-0.5 rounded-md border border-purple-500/30 animate-pulse";
  }

  timerInterval = setInterval(() => {
    remainingSeconds--;
    updateDisplay();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      onTimerFinished();
    }
  }, 1000);
}

window.pauseTimer = function() {
  clearInterval(timerInterval);
  isPaused = true;
  toggleButtons(false);

  const statusBadge = document.getElementById('timer-status-badge');
  if (statusBadge) {
    statusBadge.innerText = "Paused";
    statusBadge.className = "text-[10px] font-medium text-amber-300 bg-amber-600/30 px-2 py-0.5 rounded-md border border-amber-500/30";
  }
};

window.resetTimer = function() {
  clearInterval(timerInterval);
  isPaused = false;
  remainingSeconds = 0;
  totalSeconds = 0;

  document.getElementById('timer-input-container')?.classList.remove('hidden');
  document.getElementById('timer-display').innerText = "00:00:00";

  toggleButtons(false);
  const statusBadge = document.getElementById('timer-status-badge');
  if (statusBadge) {
    statusBadge.innerText = "Ready";
    statusBadge.className = "text-[10px] font-medium text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded-md border border-white/5";
  }
};

function onTimerFinished() {
  const taskLabel = document.getElementById('timer-label')?.value.trim();

  playAlarmSound();
  triggerNotification(taskLabel);

  const statusBadge = document.getElementById('timer-status-badge');
  if (statusBadge) {
    statusBadge.innerText = "Time's Up!";
    statusBadge.className = "text-[10px] font-bold text-red-400 bg-red-600/30 px-2 py-0.5 rounded-md border border-red-500/30 animate-bounce";
  }

  alert(taskLabel ? `⏰ ALARM: "${taskLabel}" time is up!` : "⏰ ALARM: Your set time is up!");
  resetTimer();
}

function updateDisplay() {
  const display = document.getElementById('timer-display');
  if (display) {
    display.innerText = formatTime(remainingSeconds);
  }
}

function toggleButtons(isRunning) {
  const startBtn = document.getElementById('btn-start-timer');
  const pauseBtn = document.getElementById('btn-pause-timer');

  if (isRunning) {
    startBtn?.classList.add('hidden');
    pauseBtn?.classList.remove('hidden');
    pauseBtn?.classList.add('flex');
  } else {
    pauseBtn?.classList.add('hidden');
    pauseBtn?.classList.remove('flex');
    startBtn?.classList.remove('hidden');
  }
}