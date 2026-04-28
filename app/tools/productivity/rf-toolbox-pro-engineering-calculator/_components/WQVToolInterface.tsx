'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Session } from '@supabase/supabase-js';

interface RfCalculationResult {
  parameter: string;
  value: string;
  unit: string;
}

export function WQVToolInterface() {
  const supabase = createClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isPaidUser, setIsPaidUser] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [frequencyHz, setFrequencyHz] = useState<string>('1e9'); // 1 GHz
  const [systemImpedance, setSystemImpedance] = useState<string>('50');
  const [loadImpedance, setLoadImpedance] = useState<string>('75');
  const [powerValue, setPowerValue] = useState<string>('1');
  const [powerUnit, setPowerUnit] = useState<'W' | 'dBm'>('W');

  const [calculationResults, setCalculationResults] = useState<RfCalculationResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) console.error('Error getting session:', error);
      if (data.session) {
        setSession(data.session);
        // In a real app, you would fetch a profile or subscription status
        // For this example, we'll simulate it. Replace with actual logic.
        const { data: profile } = await supabase.from('profiles').select('has_purchased_remove_ads, pro_status').single();
        if (profile && (profile.has_purchased_remove_ads || profile.pro_status === 'active')) {
            setIsPaidUser(true);
        }
      }
    };
    checkSession();
    setIsMobile(window.innerWidth < 768);
  }, [supabase.auth]);

  const handleCalculation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');
    setQuotaExceeded(false);
    setCalculationResults([]);

    if (!session) {
        setErrorMessage('You must be logged in to use this tool.');
        setIsLoading(false);
        return;
    }

    try {
        const response = await fetch('/api/tools/rf-toolbox-pro-engineering-calculator', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`,
            },
        });

        if (response.status === 402) {
            setQuotaExceeded(true);
            setIsLoading(false);
            return;
        }

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'An unexpected error occurred.');
        }

        // USP-2: Fast & Responsive Calculations (Client-side)
        const sysZ = parseFloat(systemImpedance);
        const loadZ = parseFloat(loadImpedance);
        const pVal = parseFloat(powerValue);

        if (isNaN(sysZ) || isNaN(loadZ) || isNaN(pVal) || sysZ <= 0) {
          setErrorMessage('Please enter valid, positive numerical inputs.');
          setIsLoading(false);
          return;
        }

        // Calculations
        const reflectionCoeff = (loadZ - sysZ) / (loadZ + sysZ);
        const rho = Math.abs(reflectionCoeff);
        const vswr = (1 + rho) / (1 - rho);
        const returnLoss = -20 * Math.log10(rho);
        const mismatchLoss = -10 * Math.log10(1 - Math.pow(rho, 2));
        
        let powerW: number, powerDBm: number;
        if (powerUnit === 'W') {
            powerW = pVal;
            powerDBm = 10 * Math.log10(pVal * 1000);
        } else { // dBm
            powerDBm = pVal;
            powerW = Math.pow(10, pVal / 10) / 1000;
        }

        const results: RfCalculationResult[] = [
          { parameter: 'Reflection Coefficient (Γ)', value: `${reflectionCoeff.toFixed(4)}`, unit: '' },
          { parameter: 'VSWR', value: vswr.toFixed(4), unit: ':1' },
          { parameter: 'Return Loss', value: returnLoss.toFixed(4), unit: 'dB' },
          { parameter: 'Mismatch Loss', value: mismatchLoss.toFixed(4), unit: 'dB' },
          { parameter: 'Power (W)', value: powerW.toExponential(4), unit: 'W' },
          { parameter: 'Power (dBm)', value: powerDBm.toFixed(4), unit: 'dBm' },
        ];
        
        // USP-1: Uninterrupted Workflow - results appear directly
        setCalculationResults(results);

    } catch (error: any) {
        setErrorMessage(error.message);
    } finally {
        setIsLoading(false);
    }
  };

  const redirectToCheckout = async () => {
    setIsLoading(true);
    const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId: 'price_1TR9JORoWZXxrh8fdTvoi31C', toolSlug: 'rf-toolbox-pro-engineering-calculator' }),
    });
    const { url } = await response.json();
    if (url) {
        window.location.href = url;
    } else {
        setErrorMessage('Could not create checkout session. Please try again.');
        setIsLoading(false);
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-12 items-start">
      <div className="bg-[#1C2E4A] p-8 rounded-lg border border-[#3D4A5E]">
        <h2 className="text-2xl font-bold mb-6 text-white">Calculator Inputs</h2>
        <form onSubmit={handleCalculation} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="frequency" className="block text-sm font-medium text-gray-300 mb-2">Frequency (Hz)</label>
                <input type="text" id="frequency" value={frequencyHz} onChange={e => setFrequencyHz(e.target.value)} className="w-full bg-[#0D131A] border border-[#3D4A5E] text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label htmlFor="system-impedance" className="block text-sm font-medium text-gray-300 mb-2">System Z₀ (Ohms)</label>
                <input type="text" id="system-impedance" value={systemImpedance} onChange={e => setSystemImpedance(e.target.value)} className="w-full bg-[#0D131A] border border-[#3D4A5E] text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
          </div>
           <div>
            <label htmlFor="load-impedance" className="block text-sm font-medium text-gray-300 mb-2">Load Zₗ (Ohms)</label>
            <input type="text" id="load-impedance" value={loadImpedance} onChange={e => setLoadImpedance(e.target.value)} className="w-full bg-[#0D131A] border border-[#3D4A5E] text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="power_value" className="block text-sm font-medium text-gray-300 mb-2">Power Value</label>
            <div className="flex">
              <input type="text" id="power_value" value={powerValue} onChange={e => setPowerValue(e.target.value)} className="w-full bg-[#0D131A] border border-[#3D4A5E] text-white rounded-l-md p-2 focus:ring-blue-500 focus:border-blue-500" />
              <select value={powerUnit} onChange={e => setPowerUnit(e.target.value as 'W' | 'dBm')} className="bg-[#3D4A5E] border border-l-0 border-[#3D4A5E] text-white rounded-r-md p-2 focus:ring-blue-500 focus:border-blue-500">
                <option>W</option>
                <option>dBm</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition-colors disabled:bg-gray-500 flex items-center justify-center">
            {isLoading ? (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            ) : 'Calculate'}
          </button>
        </form>
      </div>

      <div className="bg-[#111822] p-8 rounded-lg min-h-[300px]">
        <h2 className="text-2xl font-bold mb-6 text-white">Results</h2>
        {errorMessage && <div className="bg-red-900 border border-red-700 text-red-200 p-3 rounded-md">{errorMessage}</div>}
        {quotaExceeded && (
            <div className="bg-yellow-900 border border-yellow-700 text-yellow-200 p-4 rounded-md text-center">
                <p className="font-bold text-lg">Unlock Unlimited Calculations</p>
                <p className="mb-4">Purchase the one-time 'Remove Ads & Unlock' feature for unlimited access.</p>
                <button onClick={redirectToCheckout} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-md transition-colors disabled:bg-gray-500">
                    {isLoading ? 'Redirecting...' : 'Unlock Now for $7.99'}
                </button>
            </div>
        )}
        {/* USP-3: Essential Toolset Focus - Clean table output */}
        {calculationResults.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-[#3D4A5E] text-xs text-gray-200 uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Parameter</th>
                  <th scope="col" className="px-6 py-3">Value</th>
                  <th scope="col" className="px-6 py-3">Unit</th>
                </tr>
              </thead>
              <tbody>
                {calculationResults.map((result) => (
                  <tr key={result.parameter} className="bg-[#1C2E4A] border-b border-[#3D4A5E]">
                    <td className="px-6 py-4 font-medium whitespace-nowrap">{result.parameter}</td>
                    <td className="px-6 py-4">{result.value}</td>
                    <td className="px-6 py-4">{result.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!session && <p className="text-gray-400">Please log in or sign up to use the calculator.</p>}
        {session && !isPaidUser && <div className="mt-6">
            <div className="adsense-slot bg-gray-700 w-full h-[100px] flex items-center justify-center text-gray-400 rounded-md" data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT} data-ad-slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT}>Ad Placeholder</div>
        </div>}
        {isMobile && <a href="#app-coming-soon" className="block mt-6 text-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-md transition-colors">Download our App (Coming Soon)</a>}
      </div>
    </div>
  );
}