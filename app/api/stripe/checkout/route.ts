import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createServerClient } from '@/lib/supabase/server';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { priceId, toolSlug } = await request.json();

    if (!priceId) {
        return NextResponse.json({ error: 'Price ID is required' }, { status: 400 });
    }

    try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
            httpClient: Stripe.createFetchHttpClient(),
            apiVersion: '2025-02-24.acacia',
        });

        const origin = request.headers.get('origin') || 'http://localhost:3000';
        const success_url = `${origin}/tools/productivity/${toolSlug}?session_id={CHECKOUT_SESSION_ID}`;
        const cancel_url = `${origin}/tools/productivity/${toolSlug}`;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: priceId === 'price_1TR9JORoWZXxrh8fdTvoi31C' ? 'payment' : 'subscription',
            client_reference_id: user.id,
            success_url: success_url,
            cancel_url: cancel_url,
        });

        return NextResponse.json({ url: session.url }, { status: 200 });

    } catch (error: any) {
        console.error('Stripe checkout error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}