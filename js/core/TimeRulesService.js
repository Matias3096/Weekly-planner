import { DateService } from "./DateService.js";

export const TimeRulesService = {
    canToggle(date) {
        const today = new Date();
        const diff = DateService.daysBetween(date, today);
        return diff === 0 || diff === 1;
    }
};