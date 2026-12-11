import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
    expect(container.querySelectorAll('text')).toHaveLength(5);
  });

  test('hovering a letter makes only that letter\'s light layers stutter, and a tap from outside does too', () => {
    const { container, rerender } = render(<NeonTitle text="Matt" />);
    fireEvent.pointerOver(container.querySelectorAll('tspan[data-i="1"]')[0]);
    const lit = () => [...container.querySelectorAll('tspan[class]')].map((t) => t.getAttribute('data-i'));
    expect(lit()).toEqual(['1', '1', '1']); // glow, tube, core; never the casing
    rerender(<NeonTitle text="Matt" buzz={{ i: 3, n: 1 }} />);
    expect(lit()).toEqual(['1', '3', '1', '3', '1', '3']);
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
