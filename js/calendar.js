let currentDate = new Date();

function renderCalendar() {
  const monthYearDisplay = document.getElementById('calendar-month-year');
  const daysContainer = document.getElementById('calendar-days');
  
  if (!monthYearDisplay || !daysContainer) return;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Set month & year header text
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  monthYearDisplay.textContent = `${monthNames[month]} ${year}`;

  daysContainer.innerHTML = '';

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthLastDay = new Date(year, month, 0).getDate();

  const today = new Date();

  // Previous month padded days
  for (let i = firstDayIndex; i > 0; i--) {
    const dayDiv = document.createElement('div');
    dayDiv.className = 'py-1 text-slate-600 cursor-default';
    dayDiv.textContent = prevMonthLastDay - i + 1;
    daysContainer.appendChild(dayDiv);
  }

  // Current month days
  for (let day = 1; day <= totalDays; day++) {
    const dayDiv = document.createElement('div');
    const isToday = 
      day === today.getDate() && 
      month === today.getMonth() && 
      year === today.getFullYear();

    if (isToday) {
      dayDiv.className = 'py-1 rounded-full bg-purple-600 text-white font-bold cursor-pointer transition-all hover:opacity-90';
    } else {
      dayDiv.className = 'py-1 rounded-full hover:bg-white/10 text-slate-300 cursor-pointer transition-all';
    }

    dayDiv.textContent = day;
    daysContainer.appendChild(dayDiv);
  }
}

window.prevMonth = function() {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
};

window.nextMonth = function() {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
};

document.addEventListener('DOMContentLoaded', () => {
  renderCalendar();
});