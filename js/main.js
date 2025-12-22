// ===============================
// IMPORTS
// ===============================

// Configuración general del calendario (fechas inicio / fin, feriados, etc.)
import { CalendarConfig } from "./config/calendarConfig.js";

// Estrategia de planificación (genera tareas automáticas)
import { LazyPlanner } from "./core/PlannerStrategy.js";

// Crea las semanas y sus días
import { WeekFactory } from "./core/WeekFactory.js";

// Utilidades de fechas (normalizar, comparar días, etc.)
import { DateService } from "./core/DateService.js";

// Encargado de dibujar la UI
import { Renderer } from "./ui/Renderer.js";


// ===============================
// INSTANCIAS PRINCIPALES
// ===============================

// Planner “perezoso” (genera tareas sugeridas)
const planner = new LazyPlanner();

// Array donde se guardan TODAS las semanas del calendario
const weeks = [];


// ===============================
// REFERENCIAS AL DOM
// ===============================

// Contenedor donde se renderiza la grilla semanal
const board = document.getElementById('boardWrap');

// Selector de semanas (dropdown)
const weekJump = document.getElementById('weekJump');

// Botones de navegación
const prevBtn = document.getElementById('prevWeek');
const nextBtn = document.getElementById('nextWeek');


// ===============================
// CONSTRUCCIÓN DEL CALENDARIO
// ===============================

// Cursor arrancando desde el lunes de la semana inicial
let cursor = DateService.startOfWeek(CalendarConfig.START);

// Mientras no superemos la fecha final, creamos semanas
while (cursor <= CalendarConfig.END) {
  weeks.push(
    WeekFactory.createWeek(new Date(cursor), planner)
  );

  // Avanzamos 7 días (una semana)
  cursor.setDate(cursor.getDate() + 7);
}


// ===============================
// SEMANA ACTUAL (HOY)
// ===============================

// Buscamos la semana que contiene el día de hoy
let currentWeekIndex = weeks.findIndex(week =>
  week.days.some(day =>
    DateService.isSameDay(day.date, new Date())
  )
);

// Si hoy no está dentro del rango, caemos en la primera
if (currentWeekIndex < 0) {
  currentWeekIndex = 0;
}


// ===============================
// FUNCIÓN CENTRAL DE RENDER
// ===============================

function render() {
  // Dibuja la semana actual
  Renderer.renderWeek(board, weeks[currentWeekIndex]);

  // Sincroniza el selector con la semana mostrada
  weekJump.value = currentWeekIndex;
}

// Render inicial
render();


// ===============================
// BOTONES ◀ ▶ (SEMANA ANTERIOR / SIGUIENTE)
// ===============================

prevBtn.onclick = () => {
  if (currentWeekIndex > 0) {
    currentWeekIndex--;
    render();
  }
};

nextBtn.onclick = () => {
  if (currentWeekIndex < weeks.length - 1) {
    currentWeekIndex++;
    render();
  }
};


// ===============================
// SELECTOR DE SEMANAS (DROPDOWN)
// ===============================

// Creamos las opciones del select
weeks.forEach((week, index) => {
  const start = week.startDate;
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const option = document.createElement('option');
  option.value = index;
  option.textContent =
    `${start.toLocaleDateString('es-AR')} – ${end.toLocaleDateString('es-AR')}`;

  weekJump.appendChild(option);
});

// Cuando el usuario cambia de semana manualmente
weekJump.onchange = (e) => {
  currentWeekIndex = Number(e.target.value);
  render();
};
