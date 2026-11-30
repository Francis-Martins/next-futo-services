export const CATEGORIES = [
  { name: 'All', icon: '🌟' },
  { name: 'Home Services', icon: '🔌' },
  { name: 'Cleaning', icon: '🧹' },
  { name: 'Digital Services', icon: '💻' },
  { name: 'Tutoring', icon: '📚' },
  { name: 'Food & Catering', icon: '🍲' },
  { name: 'Health & Wellness', icon: '💪' },
  { name: 'Beauty & Fashion', icon: '💇' },
] as const;

// Categories offered when signing up / editing a profile
export const PROVIDER_CATEGORIES = [
  'Home Services',
  'Cleaning',
  'Digital Services',
  'Tutoring',
  'Food & Catering',
  'Health & Wellness',
  'Beauty & Fashion',
  'Other',
];

// Filter-pill dot colours from search.html
export const CATEGORY_DOT: Record<string, string> = {
  All: 'pdot',
  'Home Services': 'pdot pdot-blue',
  Cleaning: 'pdot pdot-blue',
  'Digital Services': 'pdot pdot-blue',
  Tutoring: 'pdot pdot-gold',
  'Food & Catering': 'pdot pdot-gold',
  'Health & Wellness': 'pdot pdot-blue',
  'Beauty & Fashion': 'pdot pdot-gold',
  Other: 'pdot pdot-blue',
};
