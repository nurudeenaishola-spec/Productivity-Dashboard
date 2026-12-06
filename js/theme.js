window.openThemeModal = function() {
  const modal = document.getElementById('theme-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

window.closeThemeModal = function() {
  const modal = document.getElementById('theme-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.setTheme = function(themeName) {
  // Remove all active theme classes
  document.body.classList.remove(
    'theme-cyber-purple',
    'theme-sunset-coral',
    'theme-emerald-aurora',
    'theme-midnight-blue'
  );

  // Apply new theme class
  document.body.classList.add('theme-' + themeName);

  // Save choice to localStorage
  localStorage.setItem('selectedTheme', themeName);

  closeThemeModal();
};

// Load saved theme on boot
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('selectedTheme') || 'cyber-purple';
  setTheme(savedTheme);
});