export interface ToolMetadata {
  slug: string;
  name: string;
  category: 'productivity' | 'creative' | 'engineering';
  description: string;
  path: string;
}

export const toolsRegistry: ToolMetadata[] = [
  {
    slug: 'rf-toolbox-pro-engineering-calculator',
    name: 'RF Toolbox Pro',
    category: 'productivity',
    description: 'The essential professional RF engineering calculator and utility tool.',
    path: '/tools/productivity/rf-toolbox-pro-engineering-calculator',
  },
  {
    slug: 'schematic-cleaner-pro',
    name: 'Schematic Cleaner Pro',
    category: 'productivity',
    description: 'AI-powered tool to clean, align, and standardize electronic schematics.',
    path: '/tools/productivity/schematic-cleaner-pro',
  },
  {
    slug: 'code-comment-generator',
    name: 'Code Comment Generator',
    category: 'productivity',
    description: 'Automatically generate clear and concise comments for your source code.',
    path: '/tools/productivity/code-comment-generator',
  },
  {
    slug: 'project-timeline-estimator',
    name: 'Project Timeline Estimator',
    category: 'productivity',
    description: 'Estimate project timelines based on tasks, team size, and complexity.',
    path: '/tools/productivity/project-timeline-estimator',
  },
];