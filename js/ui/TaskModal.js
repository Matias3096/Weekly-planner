import { SubjectsRepository } from '../core/SubjectsRepository.js';
import { StorageRepository } from '../core/StorageRepository.js';

const modal = document.getElementById('taskModal');
const titleInput = document.getElementById('taskTitle');
const subjectSelect = document.getElementById('taskSubject');
const newSubjectWrap = document.getElementById('newSubjectWrap');
const newSubjectInput = document.getElementById('newSubjectInput');

const cancelBtn = document.getElementById('cancelTask');
const saveBtn = document.getElementById('saveTask');

let currentDayKey = null;
let onSaveCallback = null;

export const TaskModal = {
  open(dayKey, onSave) {
    currentDayKey = dayKey;
    onSaveCallback = onSave;

    titleInput.value = '';
    newSubjectInput.value = '';

    this.loadSubjects();
    modal.classList.remove('hidden');
  },

  close() {
    modal.classList.add('hidden');
  },

  loadSubjects() {
    subjectSelect.innerHTML = '';

    const subjects = SubjectsRepository.load();

    subjects.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.name;
      opt.textContent = s.name;
      subjectSelect.appendChild(opt);
    });

    // ➕ opción nueva materia
    const opt = document.createElement('option');
    opt.value = '__new__';
    opt.textContent = '➕ Nueva materia';
    subjectSelect.appendChild(opt);

    newSubjectWrap.classList.add('hidden');
  }
};

// Mostrar input si elige "Nueva"
subjectSelect.onchange = () => {
  newSubjectWrap.classList.toggle(
    'hidden',
    subjectSelect.value !== '__new__'
  );
};

cancelBtn.onclick = () => TaskModal.close();

saveBtn.onclick = () => {
  const title = titleInput.value.trim();
  if (!title) return;

  let subject = subjectSelect.value;

  if (subject === '__new__') {
    subject = newSubjectInput.value.trim() || 'Personal';
    SubjectsRepository.addIfNotExists(subject);
  }

  StorageRepository.addManualTask(currentDayKey, {
    id: `manual-${Date.now()}`,
    title,
    subject,
    duration: '—'
  });

  TaskModal.close();
  onSaveCallback();
};

