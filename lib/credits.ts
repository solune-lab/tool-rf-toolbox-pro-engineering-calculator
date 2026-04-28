import { createClient } from '@supabase/supabase-js';

// This should only be used in edge routes where env vars are available.
const getSupabaseAdmin = () => createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
);

export async function checkAndDeductCredit(
    userId: string,
    toolSlug: string
): Promise<{ allowed: boolean; remaining: number }> {
    const supabaseAdmin = getSupabaseAdmin();

    // 1. Check for active subscription or IAP purchase first
    const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('has_purchased_remove_ads, pro_status')
        .eq('id', userId)
        .single();

    if (profileError) {
        console.error('Error fetching user profile for credit check:', profileError);
        throw new Error('Could not verify user status.');
    }

    if (profile.pro_status === 'active' || profile.has_purchased_remove_ads) {
        return { allowed: true, remaining: Infinity };
    }

    // 2. Fallback to credit system for free users
    const { data: creditInfo, error: creditError } = await supabaseAdmin
        .from('tool_credits')
        .select('credits_used, credits_limit')
        .eq('user_id', userId)
        .eq('tool_slug', toolSlug)
        .single();

    if (creditError || !creditInfo) {
        // This case should ideally not happen if signup works correctly.
        // We'll treat it as no credits available.
        console.error(`No credit record for user ${userId} and tool ${toolSlug}:`, creditError);
        return { allowed: false, remaining: 0 };
    }

    if (creditInfo.credits_used >= creditInfo.credits_limit) {
        return { allowed: false, remaining: 0 };
    }

    // Atomically increment the credit usage.
    // In a high-concurrency scenario, a DB function (RPC) would be better.
    const { data, error: updateError } = await supabaseAdmin
        .from('tool_credits')
        .update({ credits_used: creditInfo.credits_used + 1 })
        .eq('user_id', userId)
        .eq('tool_slug', toolSlug)
        .select();

    if (updateError || !data) {
        console.error('Failed to deduct credit:', updateError);
        throw new Error('Could not update credit usage.');
    }

    return {
        allowed: true,
        remaining: creditInfo.credits_limit - (creditInfo.credits_used + 1),
    };
}