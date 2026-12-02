export type SectionId = 'home' | 'projects' | 'experience' | 'skills' | 'beyond' | 'contact';
export type Outfit = 'casual' | 'hoodie' | 'basketball' | 'professional' | 'holiday';
export type Sub = 'dance' | 'sports' | 'travel' | 'gym';

export const sections: { id: SectionId; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'projects', label: 'Projects', icon: 'box' },
  { id: 'experience', label: 'Experience', icon: 'briefcase' },
  { id: 'skills', label: 'Skills', icon: 'chip' },
  { id: 'beyond', label: 'Beyond Code', icon: 'spark' },
  { id: 'contact', label: 'Contact', icon: 'mail' },
];

const bySub: Record<Sub, Outfit> = { dance: 'hoodie', sports: 'basketball', gym: 'basketball', travel: 'holiday' };

// Five outfits (spec section 4): hoodie is dance only.
export function outfitFor(id: SectionId, sub?: Sub): Outfit {
  if (id === 'beyond' && sub) return bySub[sub];
  if (id === 'experience' || id === 'contact') return 'professional';
  return 'casual';
}
