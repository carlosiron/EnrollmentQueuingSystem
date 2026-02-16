import { scriptGet, scriptPost } from './sheetsClient';

export async function getAllCounters() {
    const data = await scriptGet('getCounters');
    return data.counters || [];
}

export async function getCounter(course, yearLevel) {
    const data = await scriptGet('getCounter', { course, yearLevel });
    return data.counter || null;
}

export async function getOrCreateCounter(course, yearLevel) {
    let counter = await getCounter(course, yearLevel);
    if (!counter) {
        const newCounter = { course, yearLevel, nextNumber: 1, nowServing: 0 };
        await scriptPost('upsertCounter', newCounter);
        counter = await getCounter(course, yearLevel);
        if (!counter) counter = { ...newCounter, _rowIndex: 0 };
    }
    return counter;
}

export async function incrementNextNumber(course, yearLevel) {
    const counter = await getOrCreateCounter(course, yearLevel);
    const assignedNumber = counter.nextNumber;
    await scriptPost('upsertCounter', {
        course,
        yearLevel,
        nextNumber: counter.nextNumber + 1,
        nowServing: counter.nowServing,
    });
    return assignedNumber;
}

export async function setNowServing(course, yearLevel, number) {
    const counter = await getOrCreateCounter(course, yearLevel);
    await scriptPost('upsertCounter', {
        course,
        yearLevel,
        nextNumber: counter.nextNumber,
        nowServing: number,
    });
}

export async function clearAllCounters() {
    return scriptGet('clearCounters');
}
