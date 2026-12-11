'use client';
import { useEffect, useMemo, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { diveStage } from '@/lib/dive';
import { palette } from '@/lib/tokens';

const linear = (hex: string) => new THREE.Color(hex); // THREE.Color converts sRGB hex to linear

const fragment = /* glsl */ `
uniform sampler2D tScene;
uniform float uDive, uWarp, uInside, uTime;
uniform vec2 uRes;
uniform vec3 uRed, uOrange;
varying vec2 vUv;

float hash1(float n) { return fract(sin(n) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

// Inside the tube: horizontal phosphor streaks of three widths, flowing sideways.
vec3 streaks(vec2 uv) {
  float s = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float rows = 28.0 + fi * 70.0;
    float row = floor(uv.y * rows);
    float r = hash1(row * 1.7 + fi * 13.1);
    float lit = step(0.78 - fi * 0.12, r);
    float f = fract(uv.y * rows) - 0.5;
    float line = exp(-f * f * (40.0 + fi * 30.0));
    float flow = 0.55 + 0.45 * sin(uv.x * (2.0 + r * 9.0) - uTime * (1.5 + r * 5.0) * (0.4 + uDive) + r * 40.0);
    s += lit * line * flow * (1.2 - fi * 0.3) * (0.4 + r);
  }
  s += hash1(floor(uv.y * uRes.y * 0.5)) * 0.18;
  vec3 col = mix(uRed * 0.25, uOrange, clamp(s, 0.0, 1.0)) * s * 1.1;
  // Hot cores stay warm: tone mapping turns anything much brighter to white.
  return col + mix(uOrange, vec3(1.0, 0.7, 0.4), 0.5) * pow(clamp(s, 0.0, 1.0), 5.0) * 0.8;
}

void main() {
  // Glass curvature: edges bend away and fall off into rounded black corners.
  vec2 c = vUv * 2.0 - 1.0;
  c *= 1.0 + uWarp * 0.14 * dot(c, c);
  vec2 uv = c * 0.5 + 0.5;
  float inFrame = step(abs(c.x), 1.0) * step(abs(c.y), 1.0);

  float split = (0.0008 + uWarp * 0.004) * length(c);
  vec3 col = vec3(
    texture2D(tScene, uv + vec2(split, 0.0)).r,
    texture2D(tScene, uv).g,
    texture2D(tScene, uv - vec2(split, 0.0)).b);
  col = mix(col, aces(streaks(uv)), uInside); // the photo is shown as is; only the bright streaks need tone mapping
  col *= inFrame;

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>

  // Scanlines grow from invisible to thick as the camera nears the glass.
  float lines = mix(uRes.y * 0.5, 160.0, uWarp);
  gl_FragColor.rgb *= mix(1.0, 0.72 + 0.28 * sin(uv.y * lines * 3.14159), uWarp * (1.0 - uInside * 0.5));
  // Vignette and film grain, both heavier deeper into the dive.
  float v = smoothstep(1.5, 0.35, length(vUv - 0.5) * 2.0);
  gl_FragColor.rgb *= mix(1.0, v, 0.35 + uDive * 0.4);
  gl_FragColor.rgb += (hash2(vUv * uRes + fract(uTime) * 91.0) - 0.5) * (0.035 + uDive * 0.05);
}
`;

// Renders the scene into a buffer, then draws it through the dive shader. Takes over R3F's render (priority 1).
export function DivePass({ dive }: { dive: RefObject<{ p: number }> }) {
  const { gl, size } = useThree();
  const target = useMemo(() => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }), []);
  const { quad, cam, material } = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: target.texture },
        uDive: { value: 0 }, uWarp: { value: 0 }, uInside: { value: 0 }, uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(1, 1) },
        uRed: { value: linear(palette.red) }, uOrange: { value: linear(palette.orange) },
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: fragment,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.frustumCulled = false;
    const quad = new THREE.Scene();
    quad.add(mesh);
    return { quad, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), material };
  }, [target]);

  useEffect(() => {
    const dpr = gl.getPixelRatio();
    target.setSize(Math.round(size.width * dpr), Math.round(size.height * dpr));
    material.uniforms.uRes.value.set(size.width * dpr, size.height * dpr);
  }, [gl, size, target, material]);

  useEffect(() => () => { target.dispose(); material.dispose(); }, [target, material]);

  useFrame(({ scene, camera, clock }) => {
    const p = dive.current?.p ?? 0;
    const { warp, inside } = diveStage(p);
    const u = material.uniforms;
    u.uDive.value = p;
    u.uWarp.value = warp;
    u.uInside.value = inside;
    u.uTime.value = clock.elapsedTime;
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(quad, cam);
  }, 1);

  return null;
}
