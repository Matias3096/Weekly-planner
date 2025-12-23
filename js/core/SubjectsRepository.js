// ===============================
// SubjectsRepository
// ===============================
// Responsabilidad:
// - Persistir materias (subjects)
// - Evitar duplicados
// - Proveer lista para UI (select)
// ===============================

const KEY = 'Agenda-Subjects';

// Materias iniciales del sistema
const DEFAULT_SUBJECTS = [
  { id: 'paradigmas', name: 'Paradigmas' },
  { id: 'fisica', name: 'Física' },
  { id: 'disenio', name: 'Diseño' }
];

export const SubjectsRepository = {
  load() {
    const stored = localStorage.getItem(KEY);

    // Primera vez: inicializamos
    if (!stored) {
      localStorage.setItem(KEY, JSON.stringify(DEFAULT_SUBJECTS));
      return [...DEFAULT_SUBJECTS];
    }

    return JSON.parse(stored);
  },

  save(subjects) {
    localStorage.setItem(KEY, JSON.stringify(subjects));
  },

  addIfNotExists(name) {
    const subjects = this.load();

    if (!subjects.some(s => s.name === name)) {
      subjects.push({
        id: `sub-${Date.now()}`,
        name
      });
      this.save(subjects);
    }
  }
};
