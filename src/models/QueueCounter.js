import { getRows, appendRow, updateRow, clearSheet } from './sheetsClient';

const SHEET = 'QueueCounters';

// Header: Course | YearLevel | NextNumber | NowServing
function rowToObject(row) {
    return {
        course: row[0] || '',
        yearLevel: row[1] || '',
        nextNumber: parseInt(row[2], 10) || 1,
        nowServing: parseInt(row[3], 10) || 0,
    };
}

function objectToRow(obj) {
    return [obj.course, obj.yearLevel, String(obj.nextNumber), String(obj.nowServing)];
}

export async function getAllCounters() {
    const rows = await getRows(SHEET);
    return rows.slice(1).map((row, i) => ({ ...rowToObject(row), _rowIndex: i }));
}

export async function getCounter(course, yearLevel) {
    const all = await getAllCounters();
    return all.find(c => c.course === course && c.yearLevel === yearLevel) || null;
}

export async function getOrCreateCounter(course, yearLevel) {
    let counter = await getCounter(course, yearLevel);
    if (!counter) {
        const newCounter = { course, yearLevel, nextNumber: 1, nowServing: 0 };
        await appendRow(SHEET, objectToRow(newCounter));
        // Re-fetch to get _rowIndex
        counter = await getCounter(course, yearLevel);
    }
    return counter;
}

export async function incrementNextNumber(course, yearLevel) {
    const counter = await getOrCreateCounter(course, yearLevel);
    const assignedNumber = counter.nextNumber;
    counter.nextNumber += 1;
    await updateRow(SHEET, counter._rowIndex, objectToRow(counter));
    return assignedNumber;
}

export async function setNowServing(course, yearLevel, number) {
    const counter = await getOrCreateCounter(course, yearLevel);
    counter.nowServing = number;
    await updateRow(SHEET, counter._rowIndex, objectToRow(counter));
}

export async function clearAllCounters() {
    await clearSheet(SHEET);
}
