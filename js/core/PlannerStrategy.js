import { Subjects } from '../config/Subjects.js';
import { TaskFactory } from './TaskFactory.js';
import { DateService } from './DateService.js';

export class LazyPlanner {

  generate(weeks) {
    weeks.forEach(week => {
      week.days.forEach(day => {
        const tasks = this.getTasks(day.date);
        day.tasks.push(...tasks);
      });
    });

    return weeks;
  }

  getTasks(date) {
    const day = date.getDay();
    const todayKey = DateService.normalize(date);

    return Subjects
      .filter(s =>
        todayKey >= s.activeFrom &&
        todayKey <= s.activeTo &&
        s.rules.days.includes(day)
      )
      .map(s =>
        TaskFactory.create({
          subject: s.name,
          title: s.rules.task.title,
          duration: s.rules.task.duration,
          tag: s.color
        })
      );
  }
}
