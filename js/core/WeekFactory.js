import { DateService } from "./DateService.js";
import { StorageRepository } from "./StorageRepository.js";

export const WeekFactory = {
    createWeek(startDate, planner) {
        const days = [];

        for (let i = 0; i < 7; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate()+ i);

            const key = DateService.normalize(date);

            const autoTasks = planner.getTasks(date);
            const manualTasks = StorageRepository.getManualTasks(key);

            days.push({
            date,
            key,
            tasks: [...autoTasks, ...manualTasks]
            });

        }

        return {
            startDate,
            days
        };
    }
};