import { NextResponse } from 'next/server';
import { registerStudent } from '@/controllers/queueController';

export async function POST(request) {
    try {
        const data = await request.json();
        const result = await registerStudent(data);
        return NextResponse.json(result, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}
