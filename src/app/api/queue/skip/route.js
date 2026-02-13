import { NextResponse } from 'next/server';
import { skipCurrent } from '@/controllers/queueController';

export async function POST(request) {
    try {
        const { course, yearLevel } = await request.json();
        if (!course || !yearLevel) {
            return NextResponse.json({ error: 'course and yearLevel are required' }, { status: 400 });
        }
        const result = await skipCurrent(course, yearLevel);
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
