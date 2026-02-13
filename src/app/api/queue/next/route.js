import { NextResponse } from 'next/server';
import { callNext } from '@/controllers/queueController';

export async function POST(request) {
    try {
        const { course, yearLevel } = await request.json();
        if (!course || !yearLevel) {
            return NextResponse.json({ error: 'course and yearLevel are required' }, { status: 400 });
        }
        const result = await callNext(course, yearLevel);
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
