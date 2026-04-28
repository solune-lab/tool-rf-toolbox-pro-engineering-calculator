import Link from 'next/link';
import { toolsRegistry } from '@/lib/tools-registry';

export default function WQVRelatedTools() {
  // Filter for tools in the same category, excluding the current one
  const relatedTools = toolsRegistry.filter(
    (tool) => tool.category === 'productivity' && tool.slug !== 'rf-toolbox-pro-engineering-calculator'
  ).slice(0, 3);

  return (
    <section className="py-16 bg-[#0D131A]">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12 text-white">Related Productivity Tools</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {relatedTools.map((tool) => (
            <Link href={tool.path} key={tool.slug} className="block p-6 bg-[#1C2E4A] rounded-lg border border-[#3D4A5E] hover:border-blue-500 transition-colors">
              <h3 className="text-xl font-bold text-blue-300 mb-2">{tool.name}</h3>
              <p className="text-gray-400">{tool.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}