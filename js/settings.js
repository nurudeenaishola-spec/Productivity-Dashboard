// Settings Modal, Password Update & JSON Backup Export/Import

window.openSettingsModal = function() {
  const panel = document.getElementById('settings-dropdown');
  const mobileMenu = document.getElementById('mobile-nav-modal');

  if (panel) {
    panel.classList.remove('hidden');
    panel.classList.add('flex');
  }
  if (mobileMenu) {
    mobileMenu.classList.add('hidden');
    mobileMenu.classList.remove('flex');
  }
};

window.closeSettingsModal = function() {
  const panel = document.getElementById('settings-dropdown');
  if (panel) {
    panel.classList.add('hidden');
    panel.classList.remove('flex');
  }
};

window.handleResetDashboard = function() {
  const confirmReset = confirm(
    "Are you sure you want to reset your dashboard?\nThis will clear all saved tasks, schedule events, habits, notes, and streaks, returning your layout to its default state."
  );

  if (confirmReset) {
    [
      'apex_tasks',
      'apex_schedule',
      'apex_habits',
      'apex_quick_notes',
      'apex_daily_streak_v1',
      'apex_health_data',
      'apex_cgpa_semesters_v1',
      'apex_deadlines_v2'
    ].forEach((k) => localStorage.removeItem(k));

    window.location.reload();
  }
};

window.handleResetPassword = async function() {
  const storedHash = localStorage.getItem('apex_user_password_hash');
  if (storedHash) {
    const inputOld = prompt("Enter your CURRENT password:");
    if (inputOld === null) return;
    const oldHash = typeof window.hashApexPassword === 'function'
      ? await window.hashApexPassword(inputOld)
      : inputOld;
    if (oldHash !== storedHash) {
      alert("Incorrect current password! Reset denied.");
      return;
    }
  }

  const newPass = prompt("Enter your NEW password (minimum 4 characters):");
  if (!newPass || newPass.trim().length < 4) {
    alert("Password must be at least 4 characters long.");
    return;
  }

  const newHash = typeof window.hashApexPassword === 'function'
    ? await window.hashApexPassword(newPass.trim())
    : newPass.trim();
  localStorage.setItem('apex_user_password_hash', newHash);
  localStorage.removeItem('apex_user_password');
  alert("Password updated successfully!");
  window.closeSettingsModal();
};

window.exportDashboardData = function() {
  const backup = {
    exportedAt: new Date().toISOString(),
    app: 'Apex Space',
    data: {}
  };
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (key.startsWith('apex_') || key === 'selectedTheme') && !key.includes('password')) {
      backup.data[key] = localStorage.getItem(key);
    }
  }

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `apex-space-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

window.importDashboardData = function(event) {
  const file = event?.target?.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(String(e.target?.result || '{}'));
      const payload = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      let count = 0;
      Object.entries(payload).forEach(([k, v]) => {
        if ((k.startsWith('apex_') || k === 'selectedTheme') && typeof v === 'string' && !k.includes('password')) {
          localStorage.setItem(k, v);
          count++;
        }
      });
      if (count > 0) {
        alert(`Imported ${count} dashboard settings/records. Reloading...`);
        window.location.reload();
      } else {
        alert('No valid Apex Space backup keys found in file.');
      }
    } catch (err) {
      alert('Invalid JSON backup file.');
    }
  };
  reader.readAsText(file);
};

document.addEventListener('click', (event) => {
  const panel = document.getElementById('settings-dropdown');
  if (panel && event.target === panel) {
    window.closeSettingsModal();
  }
});