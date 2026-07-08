export const templateCategories = [
  { id: 'all', label: 'All' },
  { id: 'professional', label: 'Professional' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'creative', label: 'Creative' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'glassmorphism', label: 'Glass' },
  { id: 'modern', label: 'Modern' },
] as const;

export type TemplateCategoryId = typeof templateCategories[number]['id'];
