'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

interface ProfileData {
    has_purchased_remove_ads: boolean;
    pro_status: string | null;
}

export default function AccountPage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('has_purchased_remove_ads, pro_status')
          .eq('id', user.id)
          .single();
        
        if (error) {
          console.error('Error fetching profile:', error);
        } else {
          setProfile(profileData as ProfileData);
        }
      } else {
        router.push('/login');
      }
      setLoading(false);
    };
    fetchUserData();
  }, [router, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const redirectToCheckout = async (priceId: string) => {
    setCheckoutLoading(true);
    const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, toolSlug: 'rf-toolbox-pro-engineering-calculator' }), // slug for redirect
    });
    const { url } = await response.json();
    if (url) {
        window.location.href = url;
    } else {
        alert('Error creating checkout session.');
        setCheckoutLoading(false);
    }
  }

  if (loading) {
    return <div className="bg-[#0D131A] text-white min-h-screen flex items-center justify-center font-mono">Loading Account...</div>;
  }

  const currentPlan = profile?.pro_status === 'active' 
    ? 'Pro Subscription' 
    : profile?.has_purchased_remove_ads 
    ? 'Ads Removed (Lifetime)' 
    : 'Free Tier';

  return (
    <div className="min-h-screen bg-[#0D131A] text-gray-200 font-mono">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-white mb-8">Your Account</h1>
        <div className="max-w-2xl mx-auto bg-[#1C2E4A] rounded-lg p-8 border border-[#3D4A5E]">
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-400">Email</h2>
              <p className="text-xl text-white">{user?.email}</p>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-400">Current Plan</h2>
              <p className="text-xl text-white">{currentPlan}</p>
            </div>
            <div>
                <h2 className="text-lg font-semibold text-gray-400">Tool Access</h2>
                <p className="text-xl text-white">{currentPlan === 'Free Tier' ? 'Limited' : 'Unlimited'}</p>
            </div>

            <div className="pt-6 border-t border-[#3D4A5E] flex flex-col sm:flex-row gap-4">
                {currentPlan === 'Free Tier' && (
                    <button 
                        onClick={() => redirectToCheckout('price_1TR9JORoWZXxrh8fdTvoi31C')}
                        disabled={checkoutLoading}
                        className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-gray-500">
                        Remove Ads ($7.99)
                    </button>
                )}
                {/* Add Pro Subscription button if needed */}
                <button onClick={handleSignOut} className="w-full sm:w-auto bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                    Sign Out
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}