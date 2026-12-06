// LocalStorage backing
let quickNotes = JSON.parse(localStorage.getItem('apex_quick_notes')) || [
  "Study differential equations",
  "Revise thermodynamics",
  "Work on project prototype",
  "Call library for book renewal"
];

// Show/Hide Input Row
window.addQuickNote = function() {
  const container = document.getElementById('note-input-container');
  const input = document.getElementById('new-note-text');
  if (container) {
    container.classList.toggle('hidden');
    if (!container.classList.contains('hidden') && input) {
      input.focus();
    }
  }
};

// Save Note on submit
window.saveNewNote = function() {
  const input = document.getElementById('new-note-text');
  if (!input) return;

  const text = input.value.trim();
  if (text !== '') {
    quickNotes.push(text);
    localStorage.setItem('apex_quick_notes', JSON.stringify(quickNotes));
    input.value = '';
    renderQuickNotes();
  }
  
  document.getElementById('note-input-container')?.classList.add('hidden');
};

// Delete Note
window.deleteQuickNote = function(index) {
  quickNotes.splice(index, 1);
  localStorage.setItem('apex_quick_notes', JSON.stringify(quickNotes));
  renderQuickNotes();
};

// Render List Items
function renderQuickNotes() {
  const list = document.getElementById('quick-notes-list');
  if (!list) return;

  list.innerHTML = '';

  if (quickNotes.length === 0) {
    list.innerHTML = `<li class="text-slate-500 italic text-center py-2">No notes yet. Click + to add one!</li>`;
    return;
  }

  quickNotes.forEach((noteText, index) => {
    const li = document.createElement('li');
    li.className = 'flex items-start justify-between gap-2 group cursor-pointer hover:text-slate-100 transition-colors';
    
    li.innerHTML = 
      `<div class="flex items-start gap-2 truncate">
        <span class="text-purple-400 font-bold leading-tight">•</span>
        <span class="truncate leading-tight">${noteText}</span>
      </div>
      <button onclick="deleteQuickNote(${index})" class="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity">
        <i data-lucide="x" class="w-3.5 h-3.5"></i>
      </button>
    `;

    list.appendChild(li);
  });

  if (window.lucide) {
    lucide.createIcons();
  }
}

// Initial Render on Page Load
document.addEventListener('DOMContentLoaded', renderQuickNotes);