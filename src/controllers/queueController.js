import * as Queue from '@/models/Queue';
import * as QueueCounter from '@/models/QueueCounter';
import { checkEnrollmentStatus } from './scheduleController';

/**
 * Register a student into a queue.
 * Students can register early but their queue only activates during their time slot.
 */
export async function registerStudent(data) {
    const { studentName, studentId, yearLevel, course } = data;
    if (!studentName || !studentId || !yearLevel || !course) {
        throw new Error('All fields are required: studentName, studentId, yearLevel, course');
    }

    // Check for duplicate registration
    const existing = await Queue.findByStudentId(studentId);
    if (existing) {
        throw new Error(`Student ID ${studentId} is already registered in the queue (Queue #${existing.queueNumber})`);
    }

    // Assign queue number
    const queueNumber = await QueueCounter.incrementNextNumber(course, yearLevel);

    const entry = {
        id: generateId(),
        studentName,
        studentId,
        yearLevel,
        course,
        queueNumber,
        status: 'waiting',
        registeredAt: new Date().toISOString(),
        servedAt: '',
    };

    await Queue.addEntry(entry);
    return { success: true, queueNumber, entry };
}

/**
 * Get the status of a specific queue (course + yearLevel).
 */
export async function getQueueStatus(course, yearLevel) {
    const counter = await QueueCounter.getOrCreateCounter(course, yearLevel);
    const entries = await Queue.getEntriesByFilter(course, yearLevel);

    const waiting = entries.filter(e => e.status === 'waiting');
    const serving = entries.find(e => e.status === 'serving');
    const completed = entries.filter(e => e.status === 'completed').length;
    const skipped = entries.filter(e => e.status === 'skipped').length;

    const enrollmentStatus = await checkEnrollmentStatus(course, yearLevel);

    return {
        course,
        yearLevel,
        nowServing: counter.nowServing,
        nextNumber: counter.nextNumber,
        totalWaiting: waiting.length,
        totalCompleted: completed,
        totalSkipped: skipped,
        currentStudent: serving || null,
        enrollmentStatus,
    };
}

/**
 * Get all queue statuses (for display page).
 */
export async function getAllQueueStatuses() {
    const counters = await QueueCounter.getAllCounters();
    const allEntries = await Queue.getAllEntries();

    return Promise.all(counters.map(async (counter) => {
        const entries = allEntries.filter(e => e.course === counter.course && e.yearLevel === counter.yearLevel);
        const waiting = entries.filter(e => e.status === 'waiting').length;
        const serving = entries.find(e => e.status === 'serving');
        const enrollmentStatus = await checkEnrollmentStatus(counter.course, counter.yearLevel);

        return {
            course: counter.course,
            yearLevel: counter.yearLevel,
            nowServing: counter.nowServing,
            totalWaiting: waiting,
            currentStudent: serving || null,
            enrollmentStatus,
        };
    }));
}

/**
 * Call the next student in queue.
 */
export async function callNext(course, yearLevel) {
    const entries = await Queue.getEntriesByFilter(course, yearLevel);

    // Mark current serving as completed
    const currentServing = entries.find(e => e.status === 'serving');
    if (currentServing) {
        currentServing.status = 'completed';
        currentServing.servedAt = new Date().toISOString();
        await Queue.updateEntry(currentServing._rowIndex, currentServing);
    }

    // Find the next waiting student (lowest queue number)
    const waiting = entries
        .filter(e => e.status === 'waiting')
        .sort((a, b) => a.queueNumber - b.queueNumber);

    if (waiting.length === 0) {
        return { success: false, message: 'No more students waiting in queue.' };
    }

    const next = waiting[0];
    next.status = 'serving';
    await Queue.updateEntry(next._rowIndex, next);
    await QueueCounter.setNowServing(course, yearLevel, next.queueNumber);

    return { success: true, nowServing: next.queueNumber, student: next };
}

/**
 * Skip the current student.
 */
export async function skipCurrent(course, yearLevel) {
    const entries = await Queue.getEntriesByFilter(course, yearLevel);
    const currentServing = entries.find(e => e.status === 'serving');

    if (!currentServing) {
        return { success: false, message: 'No student is currently being served.' };
    }

    currentServing.status = 'skipped';
    await Queue.updateEntry(currentServing._rowIndex, currentServing);

    // Automatically call the next one
    return callNext(course, yearLevel);
}

/**
 * Get a student's position and status.
 */
export async function getStudentStatus(studentId) {
    const student = await Queue.findByStudentId(studentId);
    if (!student) {
        return { found: false, message: 'Student ID not found in queue.' };
    }

    const counter = await QueueCounter.getOrCreateCounter(student.course, student.yearLevel);
    const entries = await Queue.getEntriesByFilter(student.course, student.yearLevel);

    const ahead = entries.filter(e =>
        e.status === 'waiting' && e.queueNumber < student.queueNumber
    ).length;

    const enrollmentStatus = await checkEnrollmentStatus(student.course, student.yearLevel);

    return {
        found: true,
        student,
        nowServing: counter.nowServing,
        positionAhead: student.status === 'waiting' ? ahead : 0,
        enrollmentStatus,
    };
}

/**
 * Get queue entries for admin view.
 */
export async function getQueueEntries(course, yearLevel) {
    const entries = await Queue.getEntriesByFilter(course, yearLevel);
    return entries.sort((a, b) => a.queueNumber - b.queueNumber);
}

/**
 * Reset all queues (clear entries and counters).
 */
export async function resetAllQueues() {
    await Queue.clearAllEntries();
    await QueueCounter.clearAllCounters();
    return { success: true, message: 'All queues have been reset.' };
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}
