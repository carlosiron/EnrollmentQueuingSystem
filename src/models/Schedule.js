import { getRows, appendRow, updateRow, deleteRow } from './sheetsClient';

const SHEET = 'Schedules';

// Header: Course | YearLevel | Date | StartTime | EndTime | Status
const COLUMNS = ['Course', 'YearLevel', 'Date', 'StartTime', 'EndTime', 'Status'];

function rowToObject(row) {
    return {
        course: row[0] || '',
        yearLevel: row[1] || '',
        date: row[2] || '',
        startTime: row[3] || '',
        endTime: row[4] || '',
        status: row[5] || 'active',
    };
}

function objectToRow(obj) {
    return [obj.course, obj.yearLevel, obj.date, obj.startTime, obj.endTime, obj.status || 'active'];
}

export async function getAllSchedules() {
    const rows = await getRows(SHEET);
    // Skip header row
    return rows.slice(1).map((row, i) => ({ ...rowToObject(row), _rowIndex: i }));
}

export async function addSchedule(schedule) {
    await appendRow(SHEET, objectToRow(schedule));
}

export async function updateSchedule(rowIndex, schedule) {
    await updateRow(SHEET, rowIndex, objectToRow(schedule));
}

export async function removeSchedule(rowIndex) {
    await deleteRow(SHEET, rowIndex);
}

export async function getScheduleFor(course, yearLevel) {
    const all = await getAllSchedules();
    return all.find(s => s.course === course && s.yearLevel === yearLevel && s.status === 'active') || null;
}

export async function getActiveSchedules() {
    const all = await getAllSchedules();
    return all.filter(s => s.status === 'active');
}
