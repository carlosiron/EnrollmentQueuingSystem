import { scriptGet, scriptPost } from './sheetsClient';

export async function getAllSchedules() {
    const data = await scriptGet('getSchedules');
    return data.schedules || [];
}

export async function addSchedule(schedule) {
    return scriptPost('addSchedule', schedule);
}

export async function updateSchedule(rowIndex, schedule) {
    return scriptPost('updateSchedule', { ...schedule, rowIndex });
}

export async function removeSchedule(rowIndex) {
    return scriptGet('deleteSchedule', { rowIndex });
}

export async function getScheduleFor(course, yearLevel) {
    const all = await getAllSchedules();
    return all.find(s => s.course === course && s.yearLevel === yearLevel && s.status === 'active') || null;
}

export async function getActiveSchedules() {
    const all = await getAllSchedules();
    return all.filter(s => s.status === 'active');
}
