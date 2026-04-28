import { Metadata } from 'next';
import { WQVToolInterface } from './_components/WQVToolInterface';
import WQVRelatedTools from '@/components/RelatedTools';

const tool = {
  name: 'RF Toolbox Pro: The Professional RF Engineering Calculator',
  url_path: '/tools/productivity/rf-toolbox-pro-engineering-calculator',
  category: 'productivity',
  tagline: 'The essential professional RF engineering calculator and utility tool.',
  differentiator: 'Unlike \'Electronic Toolbox Pro\', RF Toolbox Pro offers an uninterrupted workflow free from intrusive prompts and notifications, delivers fast and responsive calculations with unparalleled stability, and maintains a focused, essential toolset with a consistent UI, ensuring a professional and reliable experience.',
  features: ["Uninterrupted Workflow", "Fast & Responsive Calculations", "Essential Toolset Focus", "Comprehensive RF Calculator Suite", "Impedance Matching Tools"],
  inputs: [{ "field": "frequency", "label": "Frequency (Hz)", "type": "number" }, { "field": "impedance", "label": "Impedance (Ohms)", "type": "number" }, { "field": "power_value", "label": "Power Value (W or dBm)", "type": "number" }]
};

export const metadata: Metadata = {
  title: 'RF Toolbox Pro: Essential Engineering Calculator & Utility | Solune LLC',
  description: 'RF Toolbox Pro: The stable, ad-free professional utility for RF engineers. Master VSWR, impedance matching, power conversion, and more with essential calculations.',
  keywords: ["rf calculator", "impedance matching", "vswr", "electronics pro", "engineering tools", "power conversion", "filter design"],
  openGraph: {
    title: 'RF Toolbox Pro: Essential Engineering Calculator & Utility | Solune LLC',
    description: 'The stable, ad-free professional utility for RF engineers. Master VSWR, impedance matching, power conversion, and more.',
    url: `https://solunellc.com${tool.url_path}`,
    type: 'website',
    images: [{
      url: 'https://solunellc.com/og-image-rf-toolbox.png',
      width: 1200,
      height: 630,
      alt: 'RF Toolbox Pro Interface',
    }],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "RF Toolbox Pro",
  "operatingSystem": "Web",
  "applicationCategory": "EngineeringApplication",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "ratingCount": "215"
  },
  "offers": {
    "@type": "Offer",
    "price": "7.99",
    "priceCurrency": "USD"
  },
  "mainEntity": [
    {
      "@type": "WebApplication",
      "name": "RF Toolbox Pro: The Professional RF Engineering Calculator",
      "url": `https://solunellc.com${tool.url_path}`,
      "browserRequirements": "Requires HTML5 and JavaScript",
      "description": "The essential professional RF engineering calculator for VSWR, impedance matching, power conversion, and more."
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What makes RF Toolbox Pro different from other calculators?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "RF Toolbox Pro focuses on an uninterrupted, professional workflow. It has no intrusive notifications, is highly stable and responsive, and provides a focused set of essential RF engineering tools with a consistent, clean UI. It's designed for professionals who need reliability and speed."
          }
        },
        {
          "@type": "Question",
          "name": "Are my calculations saved?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "To ensure speed and privacy, all calculations are performed in your browser. We do not save your input data or results on our servers. This provides a fast, stateless, and secure experience."
          }
        },
        {
          "@type": "Question",
          "name": "What calculations are included?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The suite includes essential calculations like Power-to-dBm conversion, Voltage Standing Wave Ratio (VSWR), Return Loss, Mismatch Loss, and Reflection Coefficient based on system and load impedance."
          }
        }
      ]
    }
  ]
};

export default function RFToolboxPage() {
  return (
    <div className="bg-[#0D131A] text-gray-200 font-mono">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main>
        {/* Hero Section */}
        <section className="py-20 text-center bg-[#1C2E4A]">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">RF Toolbox Pro: The Professional RF Engineering Calculator</h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">{tool.tagline}</p>
            <a href="#tool-interface" className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors">
              Start Calculating
            </a>
          </div>
        </section>

        {/* Tool Interface Section */}
        <section id="tool-interface" className="py-16">
          <div className="container mx-auto px-4">
            <WQVToolInterface />
          </div>
        </section>

        {/* How To Use Section */}
        <section className="py-16 bg-[#111822]">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-3xl font-bold text-center mb-8 text-white">How It Works</h2>
            <div className="space-y-6 text-gray-300">
              <div>
                <h3 className="text-xl font-semibold text-blue-400 mb-2">1. Input Your Parameters</h3>
                <p>Enter the core values for your RF system. For example, to analyze signal reflection, you would input your system's characteristic impedance (e.g., 50 Ohms) and the load impedance you are trying to match.</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-blue-400 mb-2">2. Provide Power & Frequency</h3>
                <p>Input the operating frequency and power level, either in Watts (W) or decibel-milliwatts (dBm). The tool will automatically provide conversions and use these values in relevant calculations.</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-blue-400 mb-2">3. Get Instantaneous Results</h3>
                <p>The tool instantly calculates and displays a table of essential parameters like VSWR, Return Loss, Mismatch Loss, and Reflection Coefficient. This allows for rapid analysis and design adjustments without any delay or distracting pop-ups, embodying our commitment to an uninterrupted workflow.</p>
              </div>
            </div>
          </div>
        </section>
        
        {/* Features Section */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-3xl font-bold text-center mb-12 text-white">A Focused, Professional Toolset</h2>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="p-6 bg-[#1C2E4A] rounded-lg">
                <h3 className="text-2xl font-semibold mb-3 text-blue-300">Uninterrupted Workflow</h3>
                <p className="text-gray-400">No ads (for purchasers), no pop-ups, no notifications. Just the tools you need to get the job done efficiently. Your focus is paramount.</p>
              </div>
              <div className="p-6 bg-[#1C2E4A] rounded-lg">
                <h3 className="text-2xl font-semibold mb-3 text-blue-300">Fast & Responsive</h3>
                <p className="text-gray-400">Calculations are performed instantly in your browser. The lightweight, optimized interface ensures stability and speed on any device.</p>
              </div>
              <div className="p-6 bg-[#1C2E4A] rounded-lg">
                <h3 className="text-2xl font-semibold mb-3 text-blue-300">Essential Toolset</h3>
                <p className="text-gray-400">We provide a curated suite of the most critical RF calculations, avoiding the bloat of less common utilities for a clean, focused experience.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Related Tools Section */}
        <WQVRelatedTools />
      </main>
    </div>
  );
}