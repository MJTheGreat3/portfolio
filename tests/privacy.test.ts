import { describe, expect, test } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { hasRealSheet } from '@/lib/mascot/sprites';
import type { Outfit } from '@/lib/sections';
import { FORBIDDEN } from './forbidden';

const root = join(__dirname, '..');

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const shipped = ['app', 'components', 'lib', 'content', 'public'].flatMap((d) => walk(join(root, d)));

describe('photo privacy', () => {
  test('.gitignore keeps private-photos out of git', () => {
    expect(readFileSync(join(root, '.gitignore'), 'utf8')).toMatch(/^private-photos\/$/m);
  });

  test('no shipped file references private-photos', () => {
    const hits = shipped.filter((f) => !/\.(png|jpe?g|webp|gif|pdf)$/i.test(f) && readFileSync(f, 'utf8').includes('private-photos'));
    expect(hits).toEqual([]);
  });

  test('no shipped JPEG carries EXIF metadata', () => {
    const jpegs = shipped.filter((f) => /\.jpe?g$/i.test(f));
    const withExif = jpegs.filter((f) => readFileSync(f).includes(Buffer.from('Exif\0\0')));
    expect(withExif).toEqual([]);
  });

  test('no photo of Matt is shipped: only the still scene and placeholders are raster images', () => {
    const rasters = shipped.filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f)).map((f) => f.slice(root.length + 1));
    for (const r of rasters) expect(r, r).toMatch(/^public\/(scene-still|media\/placeholder-|icons\/)/);
  });
});

describe('mascot art', () => {
  test.each<Outfit>(['casual', 'hoodie', 'basketball', 'professional', 'holiday'])('%s has a real sheet', (o) => {
    expect(hasRealSheet(o)).toBe(true);
  });
});

describe('site CV', () => {
  const tex = readFileSync(join(root, 'cv/resume.tex'), 'utf8').replace(/\\%/g, '%');
  test('has no phone number', () => {
    expect(tex).not.toMatch(/faPhone|\+91/);
  });
  test.each(FORBIDDEN)('has none of the resume numbers: %s', (n) => {
    expect(tex).not.toContain(n);
  });
});
