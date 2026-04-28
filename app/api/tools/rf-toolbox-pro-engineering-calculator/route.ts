import { NextRequest, NextResponse } from 'next/server';
import { checkAndDeductCredit } from '@/lib/credits';
import { jwtVerify, JWTPayload } from 'jose';

export const runtime = 'edge';

async function verifyJwt(token: string): Promise<JWTPayload | null> {
    if (!process.env.SUPABASE_JWT_SECRET) {
        console.error('SUPABASE_JWT_SECRET is not set');
        return null;
    }
    try {
        const secret = new TextEncoder().encode(process.env.SUPABASE_JWT_SECRET);
        const { payload } = await jwtVerify(token, secret);
        return payload;
    } catch (e) {
        console.error('JWT verification failed', e);
        return null;
    }
}

export async function POST(request: NextRequest) {

    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const payload = await verifyJwt(token);

    if (!payload || !payload.sub) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const userId = payload.sub;
    const toolSlug = 'rf-toolbox-pro-engineering-calculator';

    try {
        const { allowed, remaining } = await checkAndDeductCredit(userId, toolSlug);

        if (!allowed) {
            return NextResponse.json({ error: 'quota_exceeded', remaining: 0 }, { status: 402 });
        }

        return NextResponse.json({ success: true, remaining }, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}