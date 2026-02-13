import * as Schedule from '@/models/Schedule';

export async function listSchedules() {
    return Schedule.getAllSchedules();
}

export async function createSchedule(data) {
    const { course, yearLevel, date, startTime, endTime } = data;
    if (!course || !yearLevel || !date || !startTime || !endTime) {
        throw new Error('All fields are required: course, yearLevel, date, startTime, endTime');
    }

    // Check for duplicate (same course + yearLevel already active)
    const existing = await Schedule.getScheduleFor(course, yearLevel);
    if (existing) {
        throw new Error(`An active schedule for ${course} - ${yearLevel} already exists`);
    }

    await Schedule.addSchedule({ course, yearLevel, date, startTime, endTime, status: 'active' });
    return { success: true };
}

export async function editSchedule(rowIndex, data) {
    const { course, yearLevel, date, startTime, endTime, status } = data;
    if (!course || !yearLevel || !date || !startTime || !endTime) {
        throw new Error('All fields are required');
    }
    await Schedule.updateSchedule(rowIndex, { course, yearLevel, date, startTime, endTime, status: status || 'active' });
    return { success: true };
}

export async function deleteSchedule(rowIndex) {
    await Schedule.removeSchedule(rowIndex);
    return { success: true };
}

export async function getActiveSchedules() {
    return Schedule.getActiveSchedules();
}

/**
 * Checks if a given course + yearLevel is currently within its enrollment window.
 * Returns { isOpen, schedule, message }
 */
export async function checkEnrollmentStatus(course, yearLevel) {
    const schedule = await Schedule.getScheduleFor(course, yearLevel);
    if (!schedule) {
        return { isOpen: false, schedule: null, message: 'No schedule found for your course and year level.' };
    }

    const now = new Date();
    const [startH, startM] = schedule.startTime.split(':').map(Number);
    const [endH, endM] = schedule.endTime.split(':').map(Number);

    // Parse schedule date
    const [year, month, day] = schedule.date.split('-').map(Number);
    const startDate = new Date(year, month - 1, day, startH, startM, 0);
    const endDate = new Date(year, month - 1, day, endH, endM, 0);

    if (now < startDate) {
        return {
            isOpen: false,
            schedule,
            message: `Enrollment opens on ${schedule.date} at ${schedule.startTime}`,
            opensAt: startDate.toISOString(),
        };
    }

    if (now > endDate) {
        return { isOpen: false, schedule, message: 'Enrollment window has ended.' };
    }

    return { isOpen: true, schedule, message: 'Enrollment is currently open!' };
}
