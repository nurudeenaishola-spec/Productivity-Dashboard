// Integrated Nigerian 5.0 Scale Semester GPA & Cumulative CGPA Calculator Modal
const CGPA_STORAGE_KEY = 'apex_cgpa_semesters_v1';

let cgpaSemesters = [];

function loadCgpaSemesters() {
  try {
    const saved = JSON.parse(localStorage.getItem(CGPA_STORAGE_KEY));
    if (Array.isArray(saved) && saved.length > 0) {
      cgpaSemesters = saved;
      return;
    }
  } catch (e) {
    console.warn('Could not parse saved CGPA semesters', e);
  }
  cgpaSemesters = [
    { id: 1, name: 'Semester 1', gpa: 4.35, units: 20 },
    { id: 2, name: 'Semester 2', gpa: 4.55, units: 22 }
  ];
}

function saveCgpaSemesters() {
  localStorage.setItem(CGPA_STORAGE_KEY, JSON.stringify(cgpaSemesters));
}

function getDegreeClassification(cgpa) {
  if (cgpa >= 4.5) return 'First Class Honours';
  if (cgpa >= 3.5) return 'Second Class Upper';
  if (cgpa >= 2.4) return 'Second Class Lower';
  if (cgpa >= 1.5) return 'Third Class Honours';
  if (cgpa >= 1.0) return 'Pass';
  return 'Academic Probation';
}

function renderCgpaSemesters() {
  const container = document.getElementById('simple-semesters-list');
  if (!container) return;
  container.innerHTML = '';

  cgpaSemesters.forEach((sem, index) => {
    const row = document.createElement('div');
    row.className = 'p-3 rounded-xl bg-slate-800/60 border border-white/10 flex flex-col gap-2';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';

    const label = document.createElement('span');
    label.className = 'text-xs font-semibold text-slate-200';
    label.textContent = sem.name || `Semester ${index + 1}`;
    header.appendChild(label);

    if (cgpaSemesters.length > 1) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer';
      delBtn.textContent = 'Remove';
      delBtn.onclick = () => window.removeSimpleSemester(index);
      header.appendChild(delBtn);
    }

    const inputs = document.createElement('div');
    inputs.className = 'grid grid-cols-2 gap-2';

    const gpaWrap = document.createElement('div');
    gpaWrap.innerHTML = '<label class="block text-[10px] text-slate-400 mb-1">Semester GPA (0–5.0)</label>';
    const gpaInput = document.createElement('input');
    gpaInput.type = 'number';
    gpaInput.step = '0.01';
    gpaInput.min = '0';
    gpaInput.max = '5';
    gpaInput.value = sem.gpa;
    gpaInput.className = 'w-full bg-slate-900/80 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500';
    gpaInput.oninput = (e) => {
      cgpaSemesters[index].gpa = Math.min(5, Math.max(0, parseFloat(e.target.value) || 0));
      saveCgpaSemesters();
      window.calculateSimpleCgpa();
    };
    gpaWrap.appendChild(gpaInput);

    const unitsWrap = document.createElement('div');
    unitsWrap.innerHTML = '<label class="block text-[10px] text-slate-400 mb-1">Credit Units</label>';
    const unitsInput = document.createElement('input');
    unitsInput.type = 'number';
    unitsInput.min = '1';
    unitsInput.max = '60';
    unitsInput.value = sem.units;
    unitsInput.className = 'w-full bg-slate-900/80 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500';
    unitsInput.oninput = (e) => {
      cgpaSemesters[index].units = Math.max(0, parseInt(e.target.value, 10) || 0);
      saveCgpaSemesters();
      window.calculateSimpleCgpa();
    };
    unitsWrap.appendChild(unitsInput);

    inputs.appendChild(gpaWrap);
    inputs.appendChild(unitsWrap);
    row.appendChild(header);
    row.appendChild(inputs);
    container.appendChild(row);
  });
}

window.calculateSimpleCgpa = function() {
  let totalPoints = 0;
  let totalUnits = 0;

  cgpaSemesters.forEach((sem) => {
    const gpa = Math.min(5, Math.max(0, Number(sem.gpa) || 0));
    const units = Math.max(0, Number(sem.units) || 0);
    totalPoints += gpa * units;
    totalUnits += units;
  });

  const cgpa = totalUnits > 0 ? totalPoints / totalUnits : 0;
  const scoreEl = document.getElementById('calc-cgpa-score');
  const unitsEl = document.getElementById('calc-total-units');
  const classEl = document.getElementById('calc-cgpa-class');

  if (scoreEl) scoreEl.textContent = cgpa.toFixed(2);
  if (unitsEl) unitsEl.textContent = String(totalUnits);
  if (classEl) classEl.textContent = totalUnits > 0 ? getDegreeClassification(cgpa) : 'Add semester units';
};

window.addSimpleSemester = function() {
  const nextNum = cgpaSemesters.length + 1;
  cgpaSemesters.push({ id: Date.now(), name: `Semester ${nextNum}`, gpa: 4.0, units: 18 });
  saveCgpaSemesters();
  renderCgpaSemesters();
  window.calculateSimpleCgpa();
};

window.removeSimpleSemester = function(index) {
  if (cgpaSemesters.length <= 1) return;
  cgpaSemesters.splice(index, 1);
  saveCgpaSemesters();
  renderCgpaSemesters();
  window.calculateSimpleCgpa();
};

window.resetSimpleCgpa = function() {
  cgpaSemesters = [{ id: 1, name: 'Semester 1', gpa: 0, units: 18 }];
  saveCgpaSemesters();
  renderCgpaSemesters();
  window.calculateSimpleCgpa();
};

window.openCgpaModal = function() {
  loadCgpaSemesters();
  renderCgpaSemesters();
  window.calculateSimpleCgpa();
  const modal = document.getElementById('cgpa-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
  if (window.lucide) window.lucide.createIcons();
};

window.closeCgpaModal = function() {
  const modal = document.getElementById('cgpa-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  loadCgpaSemesters();
  renderCgpaSemesters();
  window.calculateSimpleCgpa();
});
