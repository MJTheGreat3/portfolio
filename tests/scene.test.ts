import { describe, expect, test } from 'vitest';
import { hotspots } from '@/lib/hotspots';
import { DESK, LAMP_LIGHT, sceneColours } from '@/lib/scene';
import { palette } from '@/lib/tokens';

describe('scene layout', () => {
  test('hotspot 3d positions are unique', () => {
    const keys = hotspots.map((h) => h.pos3d.join(','));
    expect(new Set(keys).size).toBe(keys.length);
  });

  test('hotspots sit inside the desk top bounds', () => {
    for (const h of hotspots) {
      const [x, , z] = h.pos3d;
      expect(Math.abs(x), h.id).toBeLessThan(DESK.w / 2);
      expect(Math.abs(z), h.id).toBeLessThan(DESK.d / 2);
    }
  });

  test('hotspots keep clear of the CRT footprint in the middle', () => {
    for (const h of hotspots) expect(Math.abs(h.pos3d[0]), h.id).toBeGreaterThan(0.6);
  });
});

describe('scene colours', () => {
  const allowed = new Set<string>([...Object.values(palette), LAMP_LIGHT]);
  test('every named scene colour is a palette colour or the lamp light', () => {
    for (const [name, c] of Object.entries(sceneColours)) expect(allowed.has(c), name).toBe(true);
  });
  test('the CRT phosphor is the palette red', () => expect(sceneColours.phosphor).toBe(palette.red));
  test('the desk is olive wood', () => expect(sceneColours.desk).toBe(palette.wood));
});
