import { TimeRulesService } from '../core/TimeRulesService.js';
import { StorageRepository } from '../core/StorageRepository.js';
import { DateService } from '../core/DateService.js';
import { LazyPlanner } from '../core/PlannerStrategy.js';
import { TaskModal } from './TaskModal.js'; // 🟢 NUEVO

const planner = new LazyPlanner();

export const Renderer = {
  renderWeek(container, week) {
    container.innerHTML = '';

    const board = document.createElement('div');
    board.className = 'board';

    week.days.forEach(day => {
      const article = document.createElement('article');
      article.className = 'day';

      /* ================= HEADER ================= */
      const header = document.createElement('h3');
      header.innerHTML = `
        <span class="date">${day.date.toLocaleDateString('es-AR')}</span>
        <span class="meta">
          (${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][day.date.getDay()]})
        </span>
      `;
      article.appendChild(header);

      /* ================= BOTÓN AGREGAR ================= */
      const addBtn = document.createElement('button');
      addBtn.className = 'add-task';
      addBtn.textContent = '+ Agregar tarea';

      // 🟢 NUEVO 22/12: delegamos al TaskModal
      addBtn.onclick = () => {
        TaskModal.open(day.key, () => {
          this.renderWeek(container, week);
        });
      };

      article.appendChild(addBtn);

      /* ================= TAREAS ================= */
      const autoTasks = planner.getTasks(day.date);
      const manualTasks = StorageRepository.getManualTasks(day.key);
      const tasks = [...autoTasks, ...manualTasks];

      if (!tasks.length) {
        const none = document.createElement('div');
        none.className = 'meta';
        none.textContent = 'Sin tareas sugeridas';
        article.appendChild(none);
      } else {
        tasks.forEach(task => {
          const done = StorageRepository.isDone(day.key, task.id);
          const canToggle = TimeRulesService.canToggle(day.date);

          const div = document.createElement('div');
          div.className = `task ${done ? 'done' : ''}`;
          div.innerHTML = `
            <input type="checkbox"
              ${done ? 'checked' : ''}
              ${!canToggle ? 'disabled' : ''}>
            <div class="chip">${task.subject}</div>
            <div style="min-width:0">
              <div class="title">${task.title}</div>
              <small>${task.duration}</small>
            </div>
          `;

          if (canToggle) {
            div.querySelector('input').addEventListener('change', () => {
              StorageRepository.toggleTask(day.key, task.id);
              this.renderWeek(container, week);
            });
          }

          article.appendChild(div);
        });
      }

      board.appendChild(article);
    });

    container.appendChild(board);
  }
};
