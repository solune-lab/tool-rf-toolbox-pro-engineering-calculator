import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { isDisposableEmail } from '@/lib/disposable-emails';

export const runtime = 'edge';

const disposableEmailList = [
    'mailinator.com', 'temp-mail.org', 'guerrillamail.com', '10minutemail.com',
    'tempmail.com', 'getnada.com', 'throwawaymail.com', 'yopmail.com',
    'fakemail.net', 'dispostable.com', 'emailondeck.com', 'sharklasers.com',
    'mailsac.com', 'mohmal.com', 'mytemp.email', 'tempmailo.com',
    'tmail.ai', 'tmail.ws', 'mail.tm', 'tempr.email'
];

async function verifyTurnstile(token: string) {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            secret: process.env.TURNSTILE_SECRET_KEY,
            response: token,
        }),
    });
    const data = await response.json();
    return data.success;
}

export async function POST(request: NextRequest) {
    const { email, password, turnstileToken, deviceFingerprint } = await request.json();

    if (!email || !password || !turnstileToken || !deviceFingerprint) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!await verifyTurnstile(turnstileToken)) {
        return NextResponse.json({ error: 'Invalid Turnstile token' }, { status: 403 });
    }

    if (isDisposableEmail(email)) {
        return NextResponse.json({ error: 'Please use a real email address' }, { status: 400 });
    }

    const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_KEY!,
    );

    // Check for existing fingerprint
    const { data: existingProfile, error: fingerprintError } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('device_fingerprint', deviceFingerprint)
        .single();

    if (fingerprintError && fingerprintError.code !== 'PGRST116') { // Ignore 'no rows found' error
        console.error('Fingerprint check error:', fingerprintError);
        return NextResponse.json({ error: 'Server error during fingerprint check' }, { status: 500 });
    }

    const { data, error } = await supabaseAdmin.auth.signUp({
        email,
        password,
    });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data.user) {
        // Create profile and initial credits
        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .insert({
                id: data.user.id,
                email: data.user.email,
                device_fingerprint: deviceFingerprint,
            });
        
        if (profileError) {
            console.error('Error creating profile:', profileError);
            // This is a partial failure, user is created but profile is not.
            // Should ideally have a cleanup mechanism, but for now we'll log and report.
            return NextResponse.json({ error: 'Could not create user profile.' }, { status: 500 });
        }

        // As per spec, everyone starts with 0 credits
        const { error: creditError } = await supabaseAdmin.from('tool_credits').insert({
            user_id: data.user.id,
            tool_slug: 'rf-toolbox-pro-engineering-calculator',
            credits_used: 0,
            credits_limit: existingProfile ? 0 : 0, // Always 0 per spec
        });

        if (creditError) {
             console.error('Error creating initial credits:', creditError);
             return NextResponse.json({ error: 'Could not set up initial tool credits.' }, { status: 500 });
        }
    }

    return NextResponse.json({ message: 'Signup successful, please check your email to confirm.' }, { status: 200 });
}