'use client';
import { useEffect, useState } from 'react';
import type { SectionId, Sub } from '@/lib/sections';

export type Active = { section: SectionId; sub?: Sub };

// Tracks which section (and which Beyond Code card) is most in view.
export function useActiveSection(enabled: boolean): Active {
  const [active, setActive] = useState<Active>({ section: 'home' });

  useEffect(() => {
    if (!enabled) return;
    const ratios = new Map<Element, number>();
    const pick = () => {
      let best: Element | null = null;
      let bestR = 0;
      for (const [el, r] of ratios) if (el.matches('section[id]') && r > bestR) { best = el; bestR = r; }
      if (!best) return;
      const section = best.id as SectionId;
      let sub: Sub | undefined;
      if (section === 'beyond') {
        let subR = 0;
        for (const [el, r] of ratios) if (el.hasAttribute('data-sub') && r > subR) { sub = el.getAttribute('data-sub') as Sub; subR = r; }
      }
      setActive((a) => (a.section === section && a.sub === sub ? a : { section, sub }));
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target, e.intersectionRatio);
        pick();
      },
      { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1], rootMargin: '-35% 0px -35% 0px' },
    );
    document.querySelectorAll('section[id], [data-sub]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);

  return active;
}
