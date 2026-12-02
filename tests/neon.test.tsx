import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { NeonTitle } from '@/components/NeonTitle';
import { ThinkingOrb } from '@/components/ThinkingOrb';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduce && q.includes('reduce'),
    media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
  }));
}

describe('NeonTitle', () => {
  test('exposes the text as an accessible name', () => {
    render(<NeonTitle text="Matt" />);
    expect(screen.getByRole('img', { name: 'Matt' })).toBeTruthy();
  });

  test('renders the five tube layers: casing, inner casing, glow, tube, core', () => {
    const { container } = render(<NeonTitle text="Matt" />);
    expect(container.querySelectorAll('use')).toHaveLength(5);
  });

  test('two titles on a page do not share SVG ids', () => {
    const { container } = render(<><NeonTitle text="A" /><NeonTitle text="B" /></>);
    const ids = [...container.querySelectorAll('[id]')].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('ThinkingOrb', () => {
  test('has an accessible label', () => {
    stubReducedMotion(false);
    render(<ThinkingOrb label="Building" />);
    expect(screen.getByLabelText('Building')).toBeTruthy();
  });

  test('holds still when reduced motion is set', () => {
    stubReducedMotion(true);
    const { container } = render(<ThinkingOrb label="Building" />);
    expect(container.querySelector('[data-paused="true"]')).toBeTruthy();
  });
});
