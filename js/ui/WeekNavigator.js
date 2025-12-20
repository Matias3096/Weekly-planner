import { DateService } from "../core/DateService.js";
import { WeekFactory } from "../core/WeekFactory.js";

export const WeekNavigator = {
    init({ container, planner, weeks}) {
        const today = new Date();
        const currentIndex = weeks.findIndex(w =>
            DateService.daysBetween(w.startDate, today) >= 0 &&
            DateService.daysBetween(w.startDate, today) < 7
        );

        return currentIndex >= 0 ? currentIndex: 0;
    }
};


