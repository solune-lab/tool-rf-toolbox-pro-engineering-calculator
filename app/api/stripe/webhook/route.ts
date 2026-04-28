import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';

async function handler(request: NextRequest) {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
        httpClient: Stripe.createFetchHttpClient(),
        apiVersion: '2025-02-24.acacia',
    });

    const signature = request.headers.get('stripe-signature');
    if (!signature) {
        return new NextResponse('Missing Stripe signature', { status: 400 });
    }

    const body = await request.text();

    let event: Stripe.Event;
    try {
        event = await stripe.webhooks.constructEventAsync(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (err: any) {
        return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
    }

    const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_KEY!
    );

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session;
            const userId = session.client_reference_id;
            const priceId = session.line_items?.data[0].price?.id;

            if (!userId) {
                console.error('No client_reference_id in checkout session');
                break;
            }

            if (priceId === 'price_1TR9JORoWZXxrh8fdTvoi31C') { // Remove Ads IAP
                const { error } = await supabaseAdmin
                    .from('profiles')
                    .update({ has_purchased_remove_ads: true })
                    .eq('id', userId);

                if (error) {
                    console.error(`Failed to update profile for user ${userId}:`, error);
                }
            } else {
                // Handle other products, like subscriptions
                 const subscriptionId = session.subscription;
                 if (typeof subscriptionId === 'string') {
                    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
                    const { error } = await supabaseAdmin.from('subscriptions').upsert({
                        user_id: userId,
                        stripe_subscription_id: subscription.id,
                        status: subscription.status,
                        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
                    });
                    if(error) console.error('Error updating subscription status:', error);
                 }
            }
            break;
        }
        case 'customer.subscription.deleted': {
            const subscription = event.data.object as Stripe.Subscription;
            const { error } = await supabaseAdmin
                .from('subscriptions')
                .update({ status: 'canceled' })
                .eq('stripe_subscription_id', subscription.id);
            
            if (error) {
                console.error(`Failed to update subscription ${subscription.id} to canceled:`, error);
            }
            break;
        }
        // ... handle other event types
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    return new NextResponse(JSON.stringify({ received: true }), { status: 200 });
}

export { handler as POST };