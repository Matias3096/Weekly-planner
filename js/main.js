import { CalendarConfig } from "./config/calendarConfig.js";
import { LazyPlanner } from "./core/PlannerStrategy.js";
import { WeekFactory } from "./core/WeekFactory.js";
import { DateService } from "./core/DateService.js";
import { Renderer } from "./ui/Renderer.js";


const planner = new LazyPlanner ();
const weeks = [];

let cursor = DateService.startOfWeek(CalendarConfig.START);

while (cursor <= CalendarConfig.END){
    weeks.push(WeekFactory.createWeek(new Date(cursor), planner));
    cursor.setDate(cursor.getDate() + 7);
}

const board = document.getElementById('boardWrap');
const today = new Date();

const currentWeek = weeks.findIndex(w =>
    w.days.some(d => DateService.isSameDay(d.date, new Date()))
);

Renderer.renderWeek(board, weeks[currentWeek >= 0 ? currentWeek : 0]);