import { describe, expect, test } from 'vitest';
import * as siteModule from '@/content/site';
import * as projectsModule from '@/content/projects';
import * as experienceModule from '@/content/experience';
import * as moreModule from '@/content/more';
import { projects } from '@/content/projects';

function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

const all = [siteModule, projectsModule, experienceModule, moreModule].flatMap(strings);
const byId = (id: string) => projects.find((p) => p.id === id)!;
const text = (id: string) => strings(byId(id)).join(' ');

// Numbers from the resume that must never reach the site (spec section 9).
const FORBIDDEN = ['50+', '30%', '10+', '8+', '100+', '10%', '82.5', '9-rule', '15-member', '20+', '3,000'];

describe('copy rules', () => {
  test.each(FORBIDDEN)('contains none of the forbidden resume numbers: %s', (n) => {
    expect(all.filter((s) => s.includes(n))).toEqual([]);
  });

  test('never contains "Matt Joseph" or "Matthew"', () => {
    expect(all.filter((s) => /Matt Joseph|Matthew/.test(s))).toEqual([]);
  });

  test('every project has audience, decision and proof', () => {
    for (const p of projects) {
      expect(p.audience.length, p.id).toBeGreaterThan(0);
      expect(p.decision.length, p.id).toBeGreaterThan(0);
      expect(p.proof.kind, p.id).toBeTruthy();
    }
  });

  test('projects are the six headline projects in spec order', () => {
    expect(projects.map((p) => p.id)).toEqual(['kaizen', 'unfog', 'vestique', 'cras', 'traffic', 'nyai']);
  });

  test('traffic card mentions Bangalore and simulator and not Go', () => {
    const t = text('traffic');
    expect(t).toMatch(/Bangalore/);
    expect(t).toMatch(/simulator/);
    expect(t).not.toMatch(/\bGo\b/);
  });

  test('nyai card says team and 217', () => {
    const t = text('nyai');
    expect(t).toMatch(/team/i);
    expect(t).toMatch(/217/);
  });

  test('placeholder proof is flagged for Traffic and NyAI', () => {
    expect(byId('traffic').proof.kind).toBe('placeholder');
    expect(byId('nyai').proof.kind).toBe('placeholder');
  });

  test('no phone number on the site', () => {
    expect(all.filter((s) => /8451910312/.test(s))).toEqual([]);
  });
});
