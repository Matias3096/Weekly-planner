export const DateService = Object.freeze({
    normalize(date){
            return date.toISOString().slice(0, 10);
},

startOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay() || 7;
    d.setDate(d.getDate() - day + 1);
    d.setHours(0, 0, 0, 0);
    return d;
},

isSameDay(a, b){
    return this.normalize(a) === this.normalize(b);
},

daysBetween(a, b) {
    const one = new Date(this.normalize(a));
    const two = new Date(this.normalize(b));
    return Math.floor((two - one)/86400000);
}
});