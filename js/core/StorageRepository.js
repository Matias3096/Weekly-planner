const KEY = 'Agenda-v2';

export const StorageRepository = {
    load() {
        return JSON.parse(localStorage.getItem(KEY)) || {};
    },

    save(data) {
        localStorage.setItem(KEY, JSON.stringify(data));
    },

    toggleTask(dateKey, taskId) {
        const data = this.load();
        data[dateKey] ??= {};
        data[dateKey][taskId] = !data[dateKey][taskId];
        this.save(data);
    },

    isDone(dateKey, taskId) {
        return !!this.load()?.[dateKey]?.[taskId];
    },

    addManualTask(dateKey, task) {
        const data = this.load();
        data[dateKey] ??= {};
        data[dateKey].manual ??= [];
        data[dateKey].manual.push(task);
        this.save(data);
    },

    getManualTasks(dateKey) {
    return this.load()?.[dateKey]?.manual ?? [];
    },

    addManualTask(dateKey, task) {
        const data = this.load();
        data[dateKey] ??= {};
        data[dateKey].manual ??= [];
        data[dateKey].manual.push(task);
        this.save(data);
    },

    getManualTasks(dateKey) {
        return this.load()?.[dateKey]?.manual ?? [];
    }


};