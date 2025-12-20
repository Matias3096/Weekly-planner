let id = 0;

export const TaskFactory = {
    create( { subject, title, duration, tag}){
        return {
            id: `task-${++id}`,
            subject,
            title,
            duration,
            tag
        };
    }
};