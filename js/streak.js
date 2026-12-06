const STREAK_STORAGE_KEY = 'apex_daily_streak_v1';

// Calculate Today's Productivity Score from saved tasks and habits
window.updateSidebarProductivityScore = function() {
  const ringEl = document.getElementById('progress-ring');
  const scoreText = document.getElementById('score-num');
  if (!ringEl || !scoreText) return;

  let totalItems = 0;
  let completedItems = 0;

  try {
    const storedTasks = JSON.parse(localStorage.getItem('apex_tasks'));
    if (Array.isArray(storedTasks) && storedTasks.length > 0) {
      totalItems += storedTasks.length;
      completedItems += storedTasks.filter((t) => t.completed).length;
    }
  } catch (e) {
    console.warn('Error parsing tasks for score', e);
  }

  try {
    const storedHabits = JSON.parse(localStorage.getItem('apex_habits'));
    if (Array.isArray(storedHabits) && storedHabits.length > 0) {
      const todayCol = new Date().getDay();
      storedHabits.forEach((h) => {
        if (Array.isArray(h.days)) {
          totalItems += 1;
          if (h.days[todayCol]) completedItems += 1;
        }
      });
    }
  } catch (e) {
    console.warn('Error parsing habits for score', e);
  }

  const scorePercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 33;

  ringEl.setAttribute('stroke-dasharray', `${scorePercentage}, 100`);
  scoreText.textContent = `${scorePercentage}%`;
};

// Daily Streak Tracking Logic
window.checkAndUpdateStreak = function() {
  const streakText = document.getElementById('streak-count');
  const todayStr = new Date().toISOString().split('T')[0];

  let streakData = {
    count: 1,
    lastVisitDate: todayStr
  };

  const stored = localStorage.getItem(STREAK_STORAGE_KEY);
  if (stored) {
    try {
      streakData = JSON.parse(stored);
      const lastVisit = new Date(streakData.lastVisitDate);
      const today = new Date(todayStr);
      const utcLast = Date.UTC(lastVisit.getFullYear(), lastVisit.getMonth(), lastVisit.getDate());
      const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
      const diffDays = Math.round((utcToday - utcLast) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streakData.count += 1;
        streakData.lastVisitDate = todayStr;
      } else if (diffDays > 1) {
        streakData.count = 1;
        streakData.lastVisitDate = todayStr;
      }
    } catch (e) {
      console.error('Error loading streak data', e);
    }
  }

  localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(streakData));

  if (streakText) {
    streakText.textContent = `${streakData.count} ${streakData.count === 1 ? 'Day' : 'Days'}`;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.checkAndUpdateStreak();
  window.updateSidebarProductivityScore();
});