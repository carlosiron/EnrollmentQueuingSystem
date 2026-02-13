import { NextResponse } from 'next/server';
import * as scheduleController from '@/controllers/scheduleController';

export async function GET() {
    try {
        const schedules = await scheduleController.listSchedules();
        return NextResponse.json({ schedules });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const data = await request.json();
        const result = await scheduleController.createSchedule(data);
        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}

export async function PUT(request) {
    try {
        const data = await request.json();
        const { rowIndex, ...schedule } = data;
        if (rowIndex === undefined) {
            return NextResponse.json({ error: 'rowIndex is required' }, { status: 400 });
        }
        const result = await scheduleController.editSchedule(rowIndex, schedule);
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}

export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const rowIndex = parseInt(searchParams.get('rowIndex'), 10);
        if (isNaN(rowIndex)) {
            return NextResponse.json({ error: 'rowIndex query param is required' }, { status: 400 });
        }
        const result = await scheduleController.deleteSchedule(rowIndex);
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
