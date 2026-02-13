import { getRows, appendRow, updateRow, clearSheet } from './sheetsClient';

const SHEET = 'Queue';

// Header: ID | StudentName | StudentID | YearLevel | Course | QueueNumber | Status | RegisteredAt | ServedAt
function rowToObject(row) {
    return {
        id: row[0] || '',
        studentName: row[1] || '',
        studentId: row[2] || '',
        yearLevel: row[3] || '',
        course: row[4] || '',
        queueNumber: parseInt(row[5], 10) || 0,
        status: row[6] || 'waiting',
        registeredAt: row[7] || '',
        servedAt: row[8] || '',
    };
}

function objectToRow(obj) {
    return [
        obj.id, obj.studentName, obj.studentId, obj.yearLevel, obj.course,
        obj.queueNumber, obj.status, obj.registeredAt, obj.servedAt || '',
    ];
}

export async function getAllEntries() {
    const rows = await getRows(SHEET);
    return rows.slice(1).map((row, i) => ({ ...rowToObject(row), _rowIndex: i }));
}

export async function getEntriesByFilter(course, yearLevel) {
    const all = await getAllEntries();
    return all.filter(e => e.course === course && e.yearLevel === yearLevel);
}

export async function findByStudentId(studentId) {
    const all = await getAllEntries();
    return all.find(e => e.studentId === studentId) || null;
}

export async function addEntry(entry) {
    await appendRow(SHEET, objectToRow(entry));
}

export async function updateEntry(rowIndex, entry) {
    await updateRow(SHEET, rowIndex, objectToRow(entry));
}

export async function clearAllEntries() {
    await clearSheet(SHEET);
}
