import { NextResponse } from 'next/server';
import * as queueController from '@/controllers/queueController';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const course = searchParams.get('course');
        const yearLevel = searchParams.get('yearLevel');
        const studentId = searchParams.get('studentId');

        // If studentId is provided, return that student's status
        if (studentId) {
            const status = await queueController.getStudentStatus(studentId);
            return NextResponse.json(status);
        }

        // If course + yearLevel provided, return that specific queue
        if (course && yearLevel) {
            const status = await queueController.getQueueStatus(course, yearLevel);
            return NextResponse.json(status);
        }

        // Otherwise return all queue statuses
        const statuses = await queueController.getAllQueueStatuses();
        return NextResponse.json({ queues: statuses });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        const result = await queueController.resetAllQueues();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
