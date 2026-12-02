# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Matt's portfolio: a calm rainy-night 3D desk with a red-phosphor CRT, a click-to-expand pixel mascot, a cursor swarm that builds the page, then a glass-UI page whose sections morph while the mascot hops between anchors.

**Architecture:** Next.js (TypeScript, static generation) on Vercel. The first screen is a React Three Fiber scene, loaded only on capable devices; everything else is plain DOM with Motion layout animations and anime.js for the swarm. Pure logic (device tier, intro phases, outfit and anchor mapping, audio, swarm planning, copy guards) lives in `lib/` and is unit-tested; visuals are verified in a real browser through cmux.

**Tech Stack:** Next.js, React, TypeScript, pnpm (current Node LTS), React Three Fiber and Three.js, Motion, anime.js, Web Audio, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-portfolio-design.md` (read it first; `NOTES.md` holds the raw research).

## Global Constraints

- Palette is exactly these five and nothing else in the UI: Black `#06070E`, Hot Fuchsia/coral red `#F6384D`, Ash Grey `#ACBDBA`, Olive Wood `#7A542E` (surfaces only, never text), Tiger Orange `#F58200`. The pale yellow lamp is 3D lighting only. The mascot has its own sprite palette.
- Names: "Matt" in site copy, "Mathew Joseph" where formal. Never "Matt Joseph", never "Matthew". LinkedIn is `linkedin.com/in/mathew--joseph`. Tagline: "Problems in, products out."
- No numbers taken from the resume appear in site copy: 50+, 30%, 10+, 8+, 100+, 10%, 82.5, 9-rule, 15-member, 20+, 3,000. Allowed: the 217-person survey and its stated percentages, release version numbers.
- Never invent observations, users, origins or metrics. The Traffic card says "simulator", names C++20, PostgreSQL and XML, and does not mention Go.
- Photos of Matt: used only locally, never uploaded or published, never in the repo or build. Only low-resolution pixel art (at most 64x64 per frame) ships.
- Free-tier hosting only. Demos without a recording use clearly marked placeholders.
- Neon titles are glass-tube style (casing, glow, tube, core). Fonts are not final; Matt picks them (Task 7 gate).
- Commits carry no "Co-Authored-By" or "Generated with Claude Code" lines (Matt's rule).
- Run the dev server and tests in cmux panes; check rendering with the cmux browser at 1440x900, 768x1024 and 390x844.
- Accessibility: keyboard-reachable hotspots and dock, visible focus, a `prefers-reduced-motion` path, readable content with JavaScript off.

## Review Focus

1. WebGL missing or context lost mid-session: the site switches to the still scene and stays usable (Task 11).
2. `localStorage` blocked (private mode): the site works and the intro simply plays each visit (Task 4).
3. Rapid double click, or skip during the swarm: no duplicate swarm, audio stops, timelines are cleaned up (Task 12).
4. Narrow phones, tall tablets and browser zoom: the mascot never covers text (Task 13).
5. JavaScript off, or tab hidden during the intro: content is still present and the intro still completes (Tasks 12, 13).

## File Structure

```
app/layout.tsx, page.tsx, globals.css      shell and tokens
lib/tokens.ts, contrast.ts                  palette and contrast helper
lib/storage.ts                              safeGet/safeSet
lib/device.ts, intro.ts                     tier detection, intro phase reducer
lib/sections.ts, anchors.ts, hotspots.ts    section, outfit, anchor, hotspot data
lib/audio.ts                                Web Audio sounds, mute
lib/swarm.ts                                deterministic cursor path planner
lib/mascot/machine.ts, sprites/*.ts         state machine and sprite data
content/site.ts, projects.ts, experience.ts copy (guarded by tests)
components/                                 Dock, glass, NeonTitle, ThinkingOrb, Mascot, scene/*, intro/*, sections/*
scripts/capture-still.ts, build-cv.sh       still render, CV compile
private-photos/                             gitignored originals
tests/                                      Vitest unit tests; tests/e2e Playwright
```

---

### Task 1: Scaffold, repo hygiene, tokens

**Files:** Create `.gitignore`, `package.json`, `tsconfig.json`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `lib/tokens.ts`, `lib/contrast.ts`, `vitest.config.ts`, `playwright.config.ts`, `tests/tokens.test.ts`.

**Interfaces:**
- Produces: `palette: { black: '#06070E'; red: '#F6384D'; ash: '#ACBDBA'; wood: '#7A542E'; orange: '#F58200' }`; `contrastRatio(a: string, b: string): number`; CSS variables `--black --red --ash --wood --orange` in `globals.css`.

- [ ] **Step 1:** `git init`, then write `.gitignore` containing `private-photos/`, `.superpowers/`, `.impeccable/`, `node_modules/`, `.next/` before the first commit.
- [ ] **Step 2:** Write failing `tests/tokens.test.ts`: `palette has exactly the five spec values`; `ash on black >= 4.5`; `red on black >= 4.5`; `orange on black >= 4.5`; `wood on black < 4.5` (documents "never text").
- [ ] **Step 3:** Scaffold Next.js (TypeScript, app router, pnpm), add Vitest and Playwright, implement `palette`, `contrastRatio` (WCAG relative luminance) and the CSS variables.
- [ ] **Step 4:** Run `pnpm vitest run tests/tokens.test.ts` (expect PASS) and `pnpm build` (expect success).
- [ ] **Step 5:** Commit `chore: scaffold app, palette tokens, repo hygiene`.

### Task 2: Content with honesty guards

**Files:** Create `content/site.ts`, `content/projects.ts`, `content/experience.ts`, `tests/content.test.ts`.

**Interfaces:**
- Produces: `site: { name: 'Matt'; formalName: 'Mathew Joseph'; tagline: 'Problems in, products out.'; linkedin: string; github: string; email: string }`; `type Proof = { kind: 'download' | 'demo' | 'recording' | 'placeholder'; url?: string }`; `type Project = { id: string; title: string; audience: string; decision: string; blurb: string; proof: Proof; stack: string[]; repo: string }`; `projects: Project[]` (Kaizen, Unfog, Vestique, CRAS, Traffic, NyAI, in that order); `experience: { org: string; role: string; period: string; points: string[] }[]` (ENAM, Piramal).

- [ ] **Step 1:** Write failing tests over every string in `content/`: `contains none of the forbidden resume numbers`; `never contains "Matt Joseph" or "Matthew"`; `every project has audience, decision and proof`; `traffic card mentions Bangalore and simulator and not Go`; `nyai card says team and 217`; `placeholder proof is flagged for Traffic and NyAI`.
- [ ] **Step 2:** Run, expect FAIL (modules missing).
- [ ] **Step 3:** Write the content from spec section 5 (card copy verbatim for Kaizen, Unfog, Traffic and NyAI; Vestique and CRAS from the spec's one-liners). No phone number on the site.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit `feat: site content with copy guards`.

### Task 3: Sections, outfits, anchors, hotspots

**Files:** Create `lib/sections.ts`, `lib/anchors.ts`, `lib/hotspots.ts`, `tests/sections.test.ts`.

**Interfaces:**
- Produces: `type SectionId = 'home'|'projects'|'experience'|'skills'|'beyond'|'contact'`; `type Outfit = 'casual'|'hoodie'|'basketball'|'professional'|'holiday'`; `type Sub = 'dance'|'sports'|'travel'|'gym'`; `sections: { id: SectionId; label: string; icon: string }[]` (order per spec 3.4); `outfitFor(id: SectionId, sub?: Sub): Outfit`; `type Anchor = 'top-left'|'top-right'|'bottom-left'|'bottom-right'|'centre'`; `anchorFor(id: SectionId): Anchor`; `anchorBox(a: Anchor, vw: number, vh: number, size: number): {x:number;y:number;w:number;h:number}`; `hotspots: { id: string; label: string; section: SectionId; sub?: Sub; pos3d: [number,number,number]; stillPct: [number,number] }[]` (six: gym, sports, music, dance, travel, books).

- [ ] **Step 1:** Failing tests: `home maps to casual`; `experience and contact map to professional`; `beyond+dance is hoodie, +sports basketball, +travel holiday, +gym basketball`; `there are six hotspots with unique ids and valid sections`; `anchorBox stays inside the viewport for every anchor at 390x844 and 1440x900`; `home anchor is centre`.
- [ ] **Step 2–4:** Run (FAIL), implement, run (PASS).
- [ ] **Step 5:** Commit `feat: section, outfit, anchor and hotspot data`.

### Task 4: Device tier, intro phases, safe storage

**Files:** Create `lib/storage.ts`, `lib/device.ts`, `lib/intro.ts`, `tests/device.test.ts`, `tests/intro.test.ts`.

**Interfaces:**
- Produces: `safeGet(k: string): string | null` and `safeSet(k: string, v: string): void` (both swallow storage errors); `type TierInput = { width: number; reducedMotion: boolean; webgl: boolean; deviceMemory?: number; hardwareConcurrency?: number; fps?: number }`; `detectTier(i: TierInput): 'full' | 'still'`; `probeFps(ms?: number): Promise<number>`; `type IntroPhase = 'idle'|'booting'|'face'|'expanding'|'building'|'done'`; `type IntroEvent = 'click'|'tick'|'skip'|'replay'`; `reduce(p: IntroPhase, e: IntroEvent): IntroPhase`; `initialPhase(visited: boolean): IntroPhase`; `markVisited(): void`; `hasVisited(): boolean`.

- [ ] **Step 1:** Failing tests: `reducedMotion forces still`; `no webgl forces still`; `fps under 40 forces still`; `width under 600 with deviceMemory under 4 forces still`; `capable desktop is full`; `skip from any non-done phase gives done`; `click while building is ignored`; `replay from done gives booting`; `initialPhase(true) is done`; `safeGet returns null and safeSet does not throw when localStorage throws`; `hasVisited is false when storage is blocked`.
- [ ] **Step 2–4:** Run (FAIL), implement, run (PASS).
- [ ] **Step 5:** Commit `feat: device tier, intro reducer, safe storage`.

### Task 5: Audio

**Files:** Create `lib/audio.ts`, `tests/audio.test.ts`.

**Interfaces:**
- Produces: `type SoundName = 'crtOn'|'keyTick'|'glassTap'|'whoosh'|'rain'`; `createAudio(ctxFactory?: () => AudioContext): { unlock(): void; play(n: SoundName): void; stopAll(): void; setMuted(m: boolean): void; muted(): boolean }`. Sounds are synthesised with Web Audio (no asset files, no licences). Volume low; `rain` only plays when explicitly requested.

- [ ] **Step 1:** Failing tests with a fake `AudioContext`: `play before unlock does nothing`; `muted blocks play`; `mute choice persists across createAudio calls`; `stopAll stops active nodes`.
- [ ] **Step 2–4:** Run, implement, run.
- [ ] **Step 5:** Commit `feat: synthesized audio with mute`.

### Task 6: Glass primitives and Dock

**Files:** Create `components/glass/GlassPanel.tsx`, `components/Dock.tsx`, `tests/e2e/dock.spec.ts`.

**Interfaces:**
- Consumes: `sections` (Task 3), `createAudio` (Task 5).
- Produces: `GlassPanel(props: { children: ReactNode; className?: string })`; `Dock(props: { active: SectionId; onSelect(id: SectionId): void; muted: boolean; onToggleMute(): void; onReplay(): void })`. Right-edge dock; label expands on hover and on focus; every control has an `aria-label`.

- [ ] **Step 1:** Failing Playwright test: `hovering an icon reveals its label`; `Tab reaches every dock control in order and shows a focus ring`; `Enter on an icon calls select`; `mute button toggles aria-pressed`.
- [ ] **Step 2–4:** Run (FAIL), implement with Motion, run (PASS).
- [ ] **Step 5:** Commit `feat: glass panel and dock`.

### Task 7: Font gate, NeonTitle, ThinkingOrb

**Files:** Create `components/NeonTitle.tsx`, `components/ThinkingOrb.tsx`, `tests/neon.test.tsx`, `docs/font-options.md`.

**Interfaces:**
- Produces: `NeonTitle(props: { text: string; size?: number })` (layered SVG: dark casing, glow blur, orange-to-red tube gradient, bright core; `role="img"` with `aria-label={text}`); `ThinkingOrb(props: { state?: 'working'|'composing'|'searching'; size?: number })`.

- [ ] **Step 1 (gate):** Show Matt three font stack options for the neon, accent serif and mono text in the cmux browser and record his pick in `docs/font-options.md`. Do not proceed to styling without his choice.
- [ ] **Step 2:** Check the thinking-orbs licence (npm `@yogesharc/thinking-orbs` and its 21st.dev page). If it permits use, install it; otherwise write a small canvas orb with the same props. Record the outcome in `docs/licenses.md`.
- [ ] **Step 3:** Failing tests: `NeonTitle exposes the text as an accessible name and renders five layers`; `ThinkingOrb renders a static frame when reduced motion is set`.
- [ ] **Step 4–5:** Implement, run (PASS), commit `feat: neon title and thinking orb`.

### Task 8: Mascot engine with placeholder art

**Files:** Create `lib/mascot/machine.ts`, `lib/mascot/sprites/placeholder.ts`, `components/Mascot.tsx`, `tests/mascot.test.ts`.

**Interfaces:**
- Consumes: `Outfit` (Task 3).
- Produces: `type MascotState = 'idle'|'look'|'nod'|'shrug'|'dance'|'hop'`; `type Face = 'neutral'|'happy'|'surprised'|'thinking'`; `type MascotEvent = 'hoverProject'|'error'|'enterDance'|'scrollAnchor'|'cursorMove'|'idleLong'|'reset'`; `mascotReducer(s: MascotState, e: MascotEvent): MascotState`; `type SpriteSheet = { w: number; h: number; palette: Record<string,string>; frames: Record<string,string[]> }`; `Mascot(props: { outfit: Outfit; state: MascotState; face: Face; size: number; lookAt?: {x:number;y:number} })` drawing a canvas with `image-rendering: pixelated`; `loadSheet(o: Outfit): SpriteSheet`.

- [ ] **Step 1:** Failing tests: `hoverProject gives nod, error gives shrug, enterDance gives dance, idleLong returns to idle after hop`; `changing outfit does not reset state`; `every frame in every sheet has equal row lengths and only palette keys`; `no frame exceeds 64x64`.
- [ ] **Step 2–4:** Run (FAIL), implement with a placeholder blocky character for all five outfits and four faces, run (PASS).
- [ ] **Step 5:** Commit `feat: mascot engine with placeholder art`.

### Task 9: Mascot art from Matt's photos

**Files:** Create `lib/mascot/sprites/{casual,hoodie,basketball,professional,holiday}.ts`, `tests/privacy.test.ts`. Modify `lib/mascot/sprites/index.ts` to prefer real sheets.

**Interfaces:** Each file default-exports a `SpriteSheet` (Task 8) with the frames and faces the mascot machine needs; the loader accepts a replacement PNG plus JSON for any frame (drop-in swap).

- [ ] **Step 1:** Failing tests: `.gitignore contains private-photos/`; `no file under public/ or app/ references private-photos`; `no image under public/ exceeds 64px in a mascot sprite and none carries EXIF`; `all five outfits have real sheets`.
- [ ] **Step 2:** Work locally from the photos (never upload or copy them into the project): draw the quiff, trimmed beard, aviators, chain and watch as pixel grids, per outfit, in a small sprite palette. Show each in the cmux browser and iterate with Matt until he approves; Matt may replace any frame.
- [ ] **Step 3:** Run tests (PASS) and commit `feat: mascot art`.

### Task 10: 3D desk scene

**Files:** Create `components/scene/DeskScene.tsx`, `components/scene/Crt.tsx`, `components/scene/Rain.tsx`, `components/scene/Hotspots.tsx`, `tests/scene.test.ts`.

**Interfaces:**
- Consumes: `hotspots` (Task 3), `Mascot` sprites (Task 8), `createAudio` (Task 5).
- Produces: `DeskScene(props: { onHotspot(id: string): void; onCrtClick(): void; phase: IntroPhase })` with code-built geometry: olive-wood desk, CRT with red-phosphor screen (boot lines, then the mascot face), left window with stars, moon, city lights and rain, right pale-yellow lamp with a light pool, mug, books, plant, vignette, slight camera drift and mouse parallax; `cameraPushIn(): Promise<void>` used by the intro.

- [ ] **Step 1:** Failing tests on pure helpers: `hotspot 3d positions are unique and inside the desk bounds`; `lamp, window and CRT light colours come from palette or the lamp constant`.
- [ ] **Step 2–3:** Implement; any third-party model used must be CC0 or clearly licensed and listed in `docs/licenses.md` with its source.
- [ ] **Step 4:** Verify in the cmux browser: scene renders, rain animates, hotspots glow on hover, frame rate stays above 50 fps on this machine, screenshot saved to `docs/verification/scene.png`.
- [ ] **Step 5:** Commit `feat: 3D desk scene`.

### Task 11: Still fallback and tier switch

**Files:** Create `scripts/capture-still.ts`, `components/scene/StillScene.tsx`, `components/scene/SceneGate.tsx`, `tests/e2e/fallback.spec.ts`.

**Interfaces:**
- Consumes: `detectTier`, `probeFps` (Task 4), `hotspots[].stillPct` (Task 3).
- Produces: `SceneGate()` choosing `DeskScene` or `StillScene`; `StillScene(props: { onHotspot(id: string): void; onCrtClick(): void })` with tappable, keyboard-focusable hotspot buttons; `scripts/capture-still.ts` renders the R3F scene at a fixed camera to `public/scene-still.webp`.

- [ ] **Step 1:** Failing Playwright tests: `reduced-motion uses the still scene`; `390x844 viewport uses the still scene`; `a webglcontextlost event switches to the still scene without reload`; `still hotspots are reachable by Tab and Enter activates them`.
- [ ] **Step 2–4:** Run (FAIL), implement, run (PASS).
- [ ] **Step 5:** Commit `feat: still fallback and scene gate`.

### Task 12: Intro sequence and swarm

**Files:** Create `lib/swarm.ts`, `components/intro/Intro.tsx`, `components/intro/Swarm.tsx`, `tests/swarm.test.ts`, `tests/e2e/intro.spec.ts`.

**Interfaces:**
- Consumes: `reduce`, `initialPhase`, `markVisited` (Task 4), `createAudio` (Task 5), `DeskScene`/`StillScene` (Tasks 10, 11), `Mascot` (Task 8).
- Produces: `type Slot = { id: string; x: number; y: number; w: number; h: number }`; `type CursorPath = { slotId: string; from: [number,number]; via: [number,number]; to: [number,number]; delayMs: number }`; `planSwarm(slots: Slot[], count: number, seed: number): CursorPath[]`; `Intro(props: { slots: Slot[]; onDone(): void })`. Flow: click CRT, unlock audio, camera push-in, mascot expands full body at centre, cursors fill the area around and behind him and build each slot, then `done`. Always-visible Skip; on repeat visits `done` immediately; reduced motion or still tier uses a short fade.

- [ ] **Step 1:** Failing unit tests: `planSwarm targets every slot`; `count is capped at 40 on narrow viewports`; `planSwarm is deterministic for a seed`. Failing Playwright tests: `Skip reaches the built page within 500 ms and stops audio`; `double click does not start two swarms`; `a second visit lands on the built page`; `tab hidden during the swarm still completes on return`; `reduced motion skips the swarm`.
- [ ] **Step 2–4:** Run (FAIL), implement with anime.js timelines that are killed on skip and on unmount, run (PASS).
- [ ] **Step 5:** Commit `feat: intro sequence and cursor swarm`.

### Task 13: Sections, morphs and mascot hops

**Files:** Create `components/sections/{Home,Projects,Experience,Skills,BeyondCode,Contact}.tsx`, `components/ProjectCard.tsx`, `components/MascotDock.tsx`, `tests/e2e/sections.spec.ts`.

**Interfaces:**
- Consumes: `projects`, `experience`, `site` (Task 2), `sections`, `anchorFor`, `anchorBox`, `outfitFor` (Task 3), `Dock` (Task 6), `NeonTitle`, `ThinkingOrb` (Task 7), `Mascot` (Task 8).
- Produces: `ProjectCard(props: { project: Project })` showing audience, decision, stack and proof (placeholder media carries a visible "placeholder" badge); `MascotDock()` observing the active section with IntersectionObserver, hopping to `anchorFor(active)`, swapping `outfitFor`, never colliding; text blocks carry `data-content`. Sections use Motion shared-layout animations so cards rearrange instead of cutting. Home shows the neon title, tagline, "what I do best" line and three proof points (spec 3.3).

- [ ] **Step 1:** Failing Playwright tests at 1440x900, 768x1024 and 390x844: `mascot bounding box never intersects any [data-content] block in any section`; `scrolling to Experience swaps to the professional outfit and Beyond Code dance swaps to the hoodie`; `home page HTML served with JavaScript disabled contains the tagline and all six project titles`; `every desk hotspot jumps to its section`.
- [ ] **Step 2–4:** Run (FAIL), implement, run (PASS).
- [ ] **Step 5:** Commit `feat: sections, morphs, mascot hops`.

### Task 14: CV, placeholders, licences, accessibility

**Files:** Create `cv/resume.tex` (Matt's LaTeX, unmodified), `scripts/build-cv.sh`, `public/cv.pdf`, `public/media/placeholder-*.webp`, `docs/licenses.md`, `tests/e2e/a11y.spec.ts`.

- [ ] **Step 1:** Failing tests: `/cv.pdf is served and the Contact download link works`; `axe finds no serious or critical violations on / in intro-done state`; `every non-decorative image has alt text`; `the Olive Wood colour is not used as a text colour in globals.css`.
- [ ] **Step 2–4:** Save the LaTeX from Matt, compile with `build-cv.sh`, generate placeholder media, fill `docs/licenses.md` for every third-party asset and library (Open Peeps, 3dicons and unDraw only if actually used), run, fix, run (PASS).
- [ ] **Step 5:** Commit `feat: CV, placeholders, licences, a11y`.

### Task 15: Deploy and final verification

**Files:** Create `docs/deploy.md`.

- [ ] **Step 1:** Create the Vercel project from the repo (free tier), set no secrets, deploy, record the URL in `docs/deploy.md`.
- [ ] **Step 2:** In the cmux browser, check the deployed URL at the three viewports: intro plays and skips, repeat visit lands on the built page, mute works, still path on the phone viewport, reduced-motion path. Run Lighthouse mobile and record scores.
- [ ] **Step 3 (Matt's actions, written out in `docs/deploy.md`):** archive the old `Resume` repo and add a redirect to the new URL; add the new URL to the GitHub bio, LinkedIn and CV; later buy a domain (never "mattjoseph").
- [ ] **Step 4:** Commit `docs: deploy notes and verification`.

---

## Self-review notes

- **Spec coverage:** sections 3.1 (Tasks 10, 11), 3.2 (12), 3.3 and 3.4 (13), 3.5 (3, 10, 11), 3.6 (6), 3.7 (4, 11, 12), 4 (1, 7), sound (5), mascot (8, 9), content and honesty rules (2), CV and licences (14), hosting and domain (15), privacy (1, 9), cmux and verification (global, 10, 15).
- **Types:** `Outfit`, `SectionId`, `Anchor`, `IntroPhase`, `SpriteSheet`, `Slot`, `Project` are defined once and consumed under the same names.
- **Left to the builder:** exact 3D geometry and shaders, sprite grids, easing curves, sound synthesis parameters, Lighthouse targets, Kaizen browser sandbox and live CRAS demo (spec section 11; not in this plan, add later if wanted).
