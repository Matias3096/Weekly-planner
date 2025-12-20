
const KEY = 'Agenda-Subjects';

const DEFAULT_SUBJECTS = [
  { id: 'paradigmas', name: 'Paradigmas' },
  { id: 'fisica', name: 'Física' },
  { id: 'disenio', name: 'Diseño' }
];

export const SubjectsRepository = {
  load() {
    const stored = localStorage.getItem(KEY);
    if (stored) return JSON.parse(stored);

    localStorage.setItem(KEY, JSON.stringify(DEFAULT_SUBJECTS));
    return DEFAULT_SUBJECTS;
  },

  save(subjects) {
    localStorage.setItem(KEY, JSON.stringify(subjects));
  },

  add(name) {
    const subjects = this.load();
    subjects.push({
      id: `sub-${Date.now()}`,
      name
    });
    this.save(subjects);
  },

  remove(id) {
    const subjects = this.load().filter(s => s.id !== id);
    this.save(subjects);
  },

  addIfNotExists(name) {
    const subjects = this.load();
    if (!subjects.some(s => s.name === name)) {
        subjects.push({ id: `sub-${Date.now()}`, name });
        this.save(subjects);
    }
}

};
