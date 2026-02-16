import { scriptGet, scriptPost } from './sheetsClient';

export async function getAllEntries() {
    const data = await scriptGet('getAllQueueEntries');
    return data.entries || [];
}

export async function getEntriesByFilter(course, yearLevel) {
    const data = await scriptGet('getQueueEntries', { course, yearLevel });
    return data.entries || [];
}

export async function findByStudentId(studentId) {
    const data = await scriptGet('findByStudentId', { studentId });
    return data.entry || null;
}

export async function addEntry(entry) {
    return scriptPost('addQueueEntry', entry);
}

export async function updateEntry(rowIndex, entry) {
    return scriptPost('updateQueueEntry', { ...entry, _rowIndex: rowIndex });
}

export async function clearAllEntries() {
    return scriptGet('clearQueue');
}
