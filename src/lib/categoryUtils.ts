// Category styling utilities
export const categoryColorMap: Record<string, { badge: string; border: string; icon: string }> = {
  'pitch-deck': {
    badge: 'bg-blue-500/20 text-blue-700',
    border: 'border-l-blue-500',
    icon: 'text-blue-500'
  },
  'financial': {
    badge: 'bg-emerald-500/20 text-emerald-700',
    border: 'border-l-emerald-500',
    icon: 'text-emerald-500'
  },
  'valuation': {
    badge: 'bg-purple-500/20 text-purple-700',
    border: 'border-l-purple-500',
    icon: 'text-purple-500'
  },
  'consulting': {
    badge: 'bg-orange-500/20 text-orange-700',
    border: 'border-l-orange-500',
    icon: 'text-orange-500'
  },
  'bundle': {
    badge: 'bg-pink-500/20 text-pink-700',
    border: 'border-l-pink-500',
    icon: 'text-pink-500'
  },
};

/**
 * Get styling for a service category
 */
export const getCategoryColors = (category?: string) => {
  return categoryColorMap[category || 'pitch-deck'] || categoryColorMap['pitch-deck'];
};

/**
 * Format category name for display
 */
export const formatCategoryName = (category: string): string => {
  return category
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};
