// LocalStorage Persistence
let scheduleEvents = JSON.parse(localStorage.getItem('apex_schedule')) || [
  { id: 1, title: "Physics Lecture", subtitle: "Quantum Mechanics", startTime: "09:00", endTime: "10:30", date: new Date().toISOString().split('T')[0], color: "border-purple-500" },
  { id: 2, title: "Project Meeting", subtitle: "Team Sync", startTime: "11:00", endTime: "12:00", date: new Date().toISOString().split('T')[0], color: "border-blue-500" },
  { id: 3, title: "Lunch Break", subtitle: "Take a short break", startTime: "13:00", endTime: "14:00", date: new Date().toISOString().split('T')[0], color: "border-amber-500" },
  { id: 4, title: "Study Session", subtitle: "Data Structures", startTime: "15:00", endTime: "17:00", date: new Date().toISOString().split('T')[0], color: "border-emerald-500" }
];

// Open Modal for New Event
window.openScheduleModal = function() {
  document.getElementById('schedule-form')?.reset();
  document.getElementById('schedule-id-input').value = '';
  document.getElementById('schedule-modal-title').innerText = 'Add Schedule Event';
  
  // Set default date to today
  const dateInput = document.getElementById('schedule-date-input');
  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

  document.getElementById('schedule-modal')?.classList.remove('hidden');
};

// Open Modal for Editing existing event
window.editScheduleEvent = function(id) {
  const item = scheduleEvents.find(e => e.id === id);
  if (!item) return;

  document.getElementById('schedule-id-input').value = item.id;
  document.getElementById('schedule-title-input').value = item.title;
  document.getElementById('schedule-subtitle-input').value = item.subtitle || '';
  document.getElementById('schedule-date-input').value = item.date;
  document.getElementById('schedule-start-input').value = item.startTime;
  document.getElementById('schedule-end-input').value = item.endTime;
  
  // Radio button color state
  const colorRadios = document.querySelectorAll('input[name="schedule-color"]');
  colorRadios.forEach(r => {
    r.checked = (r.value === item.color);
  });

  document.getElementById('schedule-modal-title').innerText = 'Edit Schedule Event';
  document.getElementById('schedule-modal')?.classList.remove('hidden');
};

// Close Modal
window.closeScheduleModal = function() {
  document.getElementById('schedule-modal')?.classList.add('hidden');
};

// Save (Add or Update)
window.handleSaveSchedule = function(e) {
  e.preventDefault();

  const id = document.getElementById('schedule-id-input').value;
  const title = document.getElementById('schedule-title-input').value.trim();
  const subtitle = document.getElementById('schedule-subtitle-input').value.trim();
  const date = document.getElementById('schedule-date-input').value;
  const startTime = document.getElementById('schedule-start-input').value;
  const endTime = document.getElementById('schedule-end-input').value;
  const color = document.querySelector('input[name="schedule-color"]:checked')?.value || 'border-purple-500';

  if (id) {
    // Update existing event
    scheduleEvents = scheduleEvents.map(evt => evt.id === Number(id) ? { id: Number(id), title, subtitle, date, startTime, endTime, color } : evt);
  } else {
    // Create new event
    scheduleEvents.push({
      id: Date.now(),
      title,
      subtitle,
      date,
      startTime,
      endTime,
      color
    });
  }

  saveAndRenderSchedule();
  closeScheduleModal();
};

// Delete Event
window.deleteScheduleEvent = function(id) {
  scheduleEvents = scheduleEvents.filter(e => e.id !== id);
  saveAndRenderSchedule();
};

function saveAndRenderSchedule() {
  localStorage.setItem('apex_schedule', JSON.stringify(scheduleEvents));
  renderTodaySchedule();
  if (typeof window.refreshNotifications === 'function') window.refreshNotifications();
}

// Render dynamic elements to widget
function renderTodaySchedule() {
  const container = document.getElementById('schedule-list-container');
  if (!container) return;

  container.innerHTML = '';

  const todayStr = new Date().toISOString().split('T')[0];
  // Filter events scheduled for today
  const todaysEvents = scheduleEvents.filter(e => e.date === todayStr);

  if (todaysEvents.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-500 text-center py-6 italic">No schedule planned for today.</p>';
    return;
  }

  // Sort chronologically by start time
  todaysEvents.sort((a, b) => a.startTime.localeCompare(b.startTime));

  todaysEvents.forEach(item => {
    const card = document.createElement('div');
    card.className = `p-3 rounded-xl bg-slate-800/40 border-l-4 ${item.color} border-y border-r border-white/5 hover:border-white/10 flex items-center justify-between group transition-all`;

    card.innerHTML = `
      <div class="flex items-center gap-3 truncate">
        <!-- Time Column -->
        <div class="text-[10px] font-medium text-slate-400 flex flex-col items-center shrink-0 w-10">
          <span>${item.startTime}</span>
          <span>${item.endTime}</span>
        </div>

        <!-- Dot & Titles -->
        <div class="flex flex-col truncate">
          <div class="flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
            <span class="text-xs font-semibold text-slate-200 truncate">${item.title}</span>
          </div>
          <span class="text-[10px] text-slate-400 pl-3 truncate">${item.subtitle || ''}</span>
        </div>
      </div>

      <!-- Action Buttons (Edit & Delete) -->
      <div class="flex items-center gap-1.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
        <button onclick="editScheduleEvent(${item.id})" class="text-slate-400 hover:text-purple-300 transition-colors p-1 cursor-pointer" title="Edit Date/Time">
          <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
        </button>
        <button onclick="deleteScheduleEvent(${item.id})" class="text-slate-400 hover:text-rose-400 transition-colors p-1 cursor-pointer" title="Delete">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `;

    container.appendChild(card);
  });

  if (window.lucide) lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', renderTodaySchedule);