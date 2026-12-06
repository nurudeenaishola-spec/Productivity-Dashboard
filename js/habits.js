// Default initial habits matching the reference UI layout
const defaultHabits = [
  { id: '1', title: 'Study', icon: 'book-open', color: 'bg-purple-600', days: [true, true, true, true, true, false, false] },
  { id: '2', title: 'Exercise', icon: 'zap', color: 'bg-amber-500', days: [true, true, true, false, false, false, false] },
  { id: '3', title: 'Meditate', icon: 'smile', color: 'bg-emerald-500', days: [false, false, false, true, true, false, false] },
  { id: '4', title: 'Read', icon: 'bookmark', color: 'bg-blue-500', days: [false, false, false, false, false, false, false] }
];

let habits = JSON.parse(localStorage.getItem('apex_habits')) || defaultHabits;

function saveHabits() {
  localStorage.setItem('apex_habits', JSON.stringify(habits));
}

function renderHabits() {
  const listContainer = document.getElementById('habit-list');
  if (!listContainer) return;

  listContainer.innerHTML = '';

  habits.forEach((habit, habitIndex) => {
    const habitRow = document.createElement('div');
    habitRow.className = 'grid grid-cols-12 gap-1 items-center text-xs';

    // Habit Label & Icon Badge
    const habitInfo = document.createElement('div');
    habitInfo.className = 'col-span-5 flex items-center gap-2 overflow-hidden';
    // Calculate total completed days for commitment tracking
const completedCount = habit.days.filter(Boolean).length;

habitInfo.innerHTML = 
  `<div class="w-6 h-6 rounded-lg ${habit.color || 'bg-purple-600'} flex items-center justify-center shrink-0 text-white">
    <i data-lucide="${habit.icon || 'check'}" class="w-3.5 h-3.5"></i>
  </div>
  <div class="flex flex-col truncate">
    <span class="text-slate-200 font-medium truncate">${habit.title}</span>
    <span class="text-[10px] text-slate-400">${completedCount}/7 Days</span>
  </div>
`;

    habitRow.appendChild(habitInfo);

    // 7 Days Grid Checkboxes
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const isChecked = habit.days[dayIndex];
      const dayBtn = document.createElement('button');
      dayBtn.onclick = () => toggleHabitDay(habitIndex, dayIndex);
      dayBtn.className = `w-5 h-5 mx-auto rounded-full flex items-center justify-center transition-all cursor-pointer ${
        isChecked 
          ? 'bg-purple-600 text-white shadow-sm shadow-purple-500/50' 
          : 'border border-white/20 hover:border-purple-400 text-transparent'
      }`;
      dayBtn.innerHTML = `<i data-lucide="check" class="w-3 h-3 ${isChecked ? 'block' : 'hidden'}"></i>`;
      
      habitRow.appendChild(dayBtn);
    }

    listContainer.appendChild(habitRow);
  });

  if (window.lucide) {
    lucide.createIcons();
  }
}

window.toggleHabitDay = function(habitIndex, dayIndex) {
  habits[habitIndex].days[dayIndex] = !habits[habitIndex].days[dayIndex];
  saveHabits();
  renderHabits();
  if (typeof window.updateSidebarProductivityScore === 'function') {
    window.updateSidebarProductivityScore();
  }
};

window.openAddHabitModal = function() {
  const modal = document.getElementById('add-habit-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
};

window.closeAddHabitModal = function() {
  const modal = document.getElementById('add-habit-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.createNewHabit = function() {
  const input = document.getElementById('habit-title-input');
  const title = input ? input.value.trim() : '';

  if (!title) return;

  const colors = ['bg-purple-600', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];
  const icons = ['target', 'flame', 'heart', 'star', 'compass', 'feather'];

  const newHabit = {
    id: Date.now().toString(),
    title: title,
    icon: icons[Math.floor(Math.random() * icons.length)],
    color: colors[Math.floor(Math.random() * colors.length)],
    days: [false, false, false, false, false, false, false]
  };

  habits.push(newHabit);
  saveHabits();
  renderHabits();

  input.value = '';
  closeAddHabitModal();
};

document.addEventListener('DOMContentLoaded', () => {
  renderHabits();
});
window.changeTimeframe = function(timeframe) {
  // You can extend this to load stored history for previous weeks
  console.log(`Switched view to: ${timeframe}`);
  renderHabits();
};