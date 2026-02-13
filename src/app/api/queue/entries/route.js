import { NextResponse } from 'next/server';
import { getQueueEntries } from '@/controllers/queueController';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const course = searchParams.get('course');
        const yearLevel = searchParams.get('yearLevel');

        if (!course || !yearLevel) {
            return NextResponse.json({ error: 'course and yearLevel are required' }, { status: 400 });
        }

        const entries = await getQueueEntries(course, yearLevel);
        return NextResponse.json({ entries });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
