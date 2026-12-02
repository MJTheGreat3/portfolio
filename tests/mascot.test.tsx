import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { mascotReducer, type MascotState } from '@/lib/mascot/machine';
import { loadSheet, FACES, STATES } from '@/lib/mascot/sprites';
import { Mascot } from '@/components/Mascot';
import type { Outfit } from '@/lib/sections';

const OUTFITS: Outfit[] = ['casual', 'hoodie', 'basketball', 'professional', 'holiday'];

afterEach(cleanup);

describe('mascotReducer', () => {
  test('hovering a project nods', () => expect(mascotReducer('idle', 'hoverProject')).toBe('nod'));
  test('an error shrugs', () => expect(mascotReducer('idle', 'error')).toBe('shrug'));
  test('entering dance dances', () => expect(mascotReducer('idle', 'enterDance')).toBe('dance'));
  test('a new anchor hops', () => expect(mascotReducer('idle', 'scrollAnchor')).toBe('hop'));
  test('idleLong returns to idle after a hop', () => expect(mascotReducer('hop', 'idleLong')).toBe('idle'));
  test('cursor movement looks only when calm', () => {
    expect(mascotReducer('idle', 'cursorMove')).toBe('look');
    expect(mascotReducer('dance', 'cursorMove')).toBe('dance');
  });
  test('hovering a project does not interrupt dancing', () => expect(mascotReducer('dance', 'hoverProject')).toBe('dance'));
  test.each<MascotState>(['look', 'nod', 'shrug', 'dance', 'hop'])('reset from %s gives idle', (s) =>
    expect(mascotReducer(s, 'reset')).toBe('idle'));
});

describe('sprite sheets', () => {
  test.each(OUTFITS)('%s: every frame has equal row lengths and only palette keys', (o) => {
    const sheet = loadSheet(o);
    for (const [name, rows] of Object.entries(sheet.frames)) {
      expect(rows.length, name).toBe(sheet.h);
      for (const r of rows) {
        expect(r.length, name).toBe(sheet.w);
        for (const ch of r) expect(ch === '.' || ch in sheet.palette, `${name} '${ch}'`).toBe(true);
      }
    }
  });

  test.each(OUTFITS)('%s: no frame exceeds 64x64', (o) => {
    const s = loadSheet(o);
    expect(s.w).toBeLessThanOrEqual(64);
    expect(s.h).toBeLessThanOrEqual(64);
  });

  test.each(OUTFITS)('%s: has a body frame for every state and every face', (o) => {
    const s = loadSheet(o);
    for (const st of STATES) expect(s.frames[`${st}-0`], `${o} ${st}`).toBeTruthy();
    for (const f of FACES) expect(s.faces[f], `${o} ${f}`).toBeTruthy();
  });
});

describe('Mascot', () => {
  test('changing outfit keeps the current state', () => {
    const { container, rerender } = render(<Mascot outfit="casual" state="dance" face="happy" size={96} />);
    rerender(<Mascot outfit="professional" state="dance" face="happy" size={96} />);
    const el = container.querySelector('[data-mascot]')!;
    expect(el.getAttribute('data-state')).toBe('dance');
    expect(el.getAttribute('data-outfit')).toBe('professional');
  });

  test('is decorative to screen readers', () => {
    const { container } = render(<Mascot outfit="casual" state="idle" face="neutral" size={96} />);
    expect(container.querySelector('[data-mascot]')!.getAttribute('aria-hidden')).toBe('true');
  });
});
