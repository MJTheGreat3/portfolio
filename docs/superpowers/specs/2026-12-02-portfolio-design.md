# Portfolio site design: Mathew Joseph ("Matt")

Date: 2026-12-02. Status: draft for approval. Companion file: `NOTES.md` (research notes and raw decisions).

## 1. Intent and the why

Mathew Joseph goes by Matt. He is an Integrated M.Tech CSE student at IIIT Bangalore (CGPA 3.53/4.00, expected graduation around 2028). He wants a portfolio site that, in the first screen, tells a visitor who he is and what he does best, and that proves it with real, usable work.

The audience is mostly recruiters, for software engineering internships and early roles (applied ML and systems lean) and product manager roles, in India and abroad. Engineers who visit should also think the site is cool.

The message to carry: Matt builds things that work (function) and that people want to use (value). The tagline is **"Problems in, products out."** The one-line positioning is: end-to-end builder across ML, data and apps who starts from the user. Matt has not rewritten this line, so it is a proposal he can change.

Success looks like:
- A recruiter understands who Matt is and what he does best within the first built screen, without scrolling, even if they skip the intro.
- A recruiter can reach projects, experience and the CV within a few seconds, from the first frame.
- At least a few projects can be tried or downloaded, not only read about.
- Engineers remember the craft: the desk, the CRT, the swarm of cursors, the pixel mascot, the glass UI.
- Product managers can see product thinking: who each project is for, what was decided, what was left out.

## 2. Goals, non-goals, anti-goals

Goals
- A cinematic but fast first screen (calm rainy night desk, red phosphor CRT, pixel mascot), followed by a premium, glass-UI, retro-futuristic page that morphs and rearranges as the visitor scrolls.
- Every project card shows proof it works (demo, download, screenshot or recording) and who it is for.
- One constant palette and a consistent typographic voice across the whole site.
- Skippable intro, accessible fallbacks, fast on phones.

Non-goals
- No blog, CMS, comments, login, analytics dashboards or contact form backend in v1 (Contact is links, email and the CV PDF).
- No always-on paid servers. Demos run on free tiers or are recordings.
- No full 3D world for the rest of the site; 3D is for the first screen only.
- No fabricated stories, users, observations or metrics anywhere in the copy (see section 9).

Anti-goals (would make this a failure even if it technically works)
- The intro blocks or slows a recruiter who wants projects.
- A heavy scene that janks on a mid phone or hides content from keyboard and screen-reader users.
- Content that Matt cannot defend in an interview.
- A first screen that is busy, loud or red-alarming; it must stay minimal and peaceful.

## 3. The experience, step by step

### 3.1 First screen (calm)
A night desk by a rainy window, rendered in 3D. Minimal and peaceful. No title, no text, no neon sign yet.
- Window on the left: night sky with stars and moon, city lights, rain on the glass. A faint cool spill falls on the wall.
- Pale yellow desk lamp on the right is the main light, with a warm pool on the desk.
- In the middle, an old CRT computer on an olive-wood desk. The screen is red phosphor on black. It shows a classic loading screen, then the mascot's face waking up.
- Small objects around the CRT express Matt's interests (see 3.5). A mug and a plant are pure decoration.
- Soft vignette, slight camera drift, subtle parallax with the mouse.
- Visible controls from the start: a small "skip" and a mute/sound toggle. Sound stays off until the first click.

### 3.2 Click, expansion, swarm
1. Clicking the CRT (or pressing Enter/Space while it is focused) starts the sequence. First click also unlocks audio.
2. The mascot expands to a full-body figure. The camera pushes into the CRT screen, and the screen fills the viewport.
3. The mascot stays full body at the centre. A swarm of cursors then fills the screen around and behind him and builds the page elements: neon title, tagline, what-I-do-best statement, proof points, dock, section previews. The mascot does not turn into the swarm.
4. The whole sequence takes about 10 seconds. It can be skipped at any time. A skipped or repeated visit jumps to the finished state.

### 3.3 Built home screen
The home screen shows, with the mascot at the centre and "built" elements arranged around him:
- Neon glass-tube title ("Matt", with "Mathew Joseph" as the formal name where appropriate), then the tagline "Problems in, products out."
- A one-line "what I do best" statement and three proof points (proposal: the legal discovery survey of 217 responses, Kaizen shipped on desktop and Android, two internships on real platforms). Matt may replace these.
- Primary calls to action: See projects, Download CV.
- Thinking-orb components wherever an "agent working" or "loading" state fits (swarm building, demo loading).

### 3.4 Scrolling, sections and the mascot
Sections, in order (one dock icon each):
1. Home
2. Projects
3. Experience
4. Skills
5. Beyond Code (dance, gym, music, sports, books with a short reading list, tech fest)
6. Contact (links, email, CV download)

As the visitor scrolls, the layout morphs and rearranges between sections without hard cuts (shared-element and layout animations). The mascot hops between positions at corners and edges so he stays visible but never covers content. He reacts: follows the cursor with his eyes, nods when a project is hovered, shrugs on errors, dances in the dance section, idles when still.

### 3.5 Desk objects (first-screen hotspots)
Six small objects, each glows on hover and jumps to its section: dumbbell (gym), basketball (sports), headphones on a vinyl record (music), dance shoes (Impulse dance club), camera (travel and Unfog), stack of books (reading). On touch devices they are tappable. Keyboard users can reach each with Tab. Keep them small enough that the first screen stays quiet.

### 3.6 Dock
Apple-style glass dock on the right edge with one icon per section. Icons expand with a label and animation on hover. Also holds: sound toggle, "replay intro", theme-neutral controls only (the site has a single palette).

### 3.7 Repeat visits and fallbacks
- First visit: full sequence, always skippable.
- Repeat visits (remembered locally): land directly on the built page; "replay intro" in the dock.
- Phones, slow devices, low-power mode and reduced-motion: the 3D scene is replaced by a still image of the same desk, and the sequence is shortened to a simple fade. The built page is identical in content.
- No-JS: a readable static page with the same content.

## 4. Visual design

Mood: retro-futuristic. Old CRT, scanlines and a faint grid meet modern glass UI.

Palette (constant; nothing else is used):
- Black `#06070E`: backgrounds.
- Hot Fuchsia / coral red `#F6384D`: CRT phosphor and primary accent.
- Ash Grey `#ACBDBA`: body text and glass UI neutral.
- Olive Wood `#7A542E`: desk and other surfaces only; about 3:1 on black, so never for text.
- Tiger Orange `#F58200`: secondary accent.
The pale yellow lamp is lighting inside the 3D scene only, not a UI colour.

Neon titles: glass-tube style like the VIBE reference. A dark glass casing, a glowing tube tracing the letter outline, a bright inner core, and colour shifting along the tube (orange to red, core lightened from ash grey). Rounded bold sans for the tube (the mockup used Rubik Bold). Mixed with an old-style serif italic accent (mockup: Instrument Serif) and a monospace for screen and system text (mockup: JetBrains Mono). Fonts are not final: Matt asked to be consulted heavily before they are fixed.

Glass UI: translucent blurred panels with thin light borders, Apple-style, used for the dock, cards and menus.

Sound: silent until first click, then low volume. CRT power-on hum, soft key ticks while cursors build, glass taps on the dock, quiet whoosh on section morphs. Optional rain ambience, off by default. A speaker icon in the dock mutes; the choice is remembered.

Mascot outfits (Matt's five, confirmed): a plain casual tee with the silver chain and watch (Home default and the CRT face), a hoodie (dance only), basketball-inspired (sports, plus a gym beat), professional with a blazer and a good steel watch (Experience, Contact), and a holiday look (travel and Unfog). Base look: dark wavy quiff, trimmed full beard, aviator sunglasses, silver chain, watch. Accessories double as animation (sunglasses up and down, watch check when idle, chain glint). The mascot gets its own small sprite palette for skin, hair and clothing; the UI stays strictly in the five colours. No licensed logos on clothing.

Mascot: a slightly pixelated, game-style character loosely based on Matt (Matt will supply a photo). Needs many faces, outfits, movements and reactions. Art route (hybrid): the first version is drawn in code as sprite sheets from the photo; Matt replaces any frames he dislikes with his own or generated art. The mascot must read as a face at CRT size and as a full body at centre.

## 5. Content

Name usage: "Matt" in site copy; "Mathew Joseph" where a formal name fits (CV, metadata, footer). Never "Matt Joseph", never "Matthew". LinkedIn is `linkedin.com/in/mathew--joseph` (double hyphen); the old site had a mismatched URL.

### Projects (headline set)
Each card shows: what it is, who it is for, one key decision, proof it works (live demo, download, screenshot or recording), stack, repo link. No metrics unless verifiable from a public source (section 9).

- **Kaizen.** "I wanted one place for practice, gym, tasks, money and habits without handing that data to someone else's server. Kaizen is local-first: encrypted on the device and synced between laptop and phone through Google Drive or directly over LAN, with no server of its own. Desktop (macOS) and Android, built with Tauri 2 and React." Proof: GitHub releases with an Android APK and a macOS DMG. Try it: download, plus a browser sandbox with sample data (candidate).
- **Unfog.** "A travel journal that shows what you have explored. It records your routes, collects trip photos, and clears the fog on the map as you cover new ground." Android, Kotlin, Jetpack Compose, MapLibre with OpenFreeMap (no API key), home-screen widget, live trip view. Proof: APK releases. Try it: download the APK.
- **Vestique.** Multimodal fashion visual search: YOLO localisation, BLIP captioning, CLIP embeddings, vector search with Pinecone, Streamlit UI. Try it: free-tier hosted demo with sample photos; the heavy re-ranking step is optional.
- **CRAS.** Contamination Risk Analysis System for Bangalore: QGIS, PostGIS and pgRouting over several geospatial datasets, flagging exposed hospitals, schools and homes. Try it: a pre-run scenario you can click through, or a small hosted instance from the Docker Compose setup (builder decides).
- **Traffic Management System (reel).** "I study in Bangalore, a city where traffic is dense and signal decisions are hard to get right. I built this with Bangalore in mind, to see how far automation could take over those decisions. Three services in C++20 react to sensor events through PostgreSQL triggers and async messaging, and a rule engine decides when to extend, shorten or hold a signal. It runs as a simulator." Stack: C++20, PostgreSQL, XML. No Go. Do not claim real observations, real data, deployment, or that Bangalore signals are fixed-timer. Shown as a recording or replay.
- **Legal judgment retrieval and RAG, "NyAI" (reel).** Team project, four people. "Led the user survey and the research synthesis, and drove most of the product definition. Users wanted verifiable citations above all, so we chose deterministic RAG over open-ended generation." Evidence from the survey (217 responses, collected via NUSRL Ranchi, mostly law students and academics; litigators are a small subgroup and must be described as such). Three MVP pillars: federated case search, citation guardrail and citator, legal reasoning engine. Shown as recorded questions and answers; the model needs a large GPU, so it is not hosted live.

Not featured (kept in the repo list or dropped): Alexa-Meeting-MCP, Waldo (early), HealthInsight, CommDir, course simulators, DevOps exercises.

### Experience
- **ENAM Holdings**, SDE Intern, Mumbai, Jun to Aug 2025: secure, cloud-hosted multi-user web platform with role-based access and sessions; fault-tolerant scrapers aggregating stock news, filings and market signals from many sources. No numbers.
- **Piramal Realty**, Data Visualization Engineer Intern, Mumbai, Jun to Aug 2024: led the migration of enterprise analytics from Qlik to Tableau and rebuilt interactive dashboards for leadership and business units; connected workflow tooling with MS Project for scheduled and event-based reminders to internal users and external vendors. No numbers.

### Skills
Languages: C, C++, Python, Java, JavaScript, TypeScript, Kotlin, Swift, Lua, SQL, HTML, CSS. Frameworks and tools: Spring Boot, Node/Express, React, React Native, Tauri, PostgreSQL/PostGIS, MongoDB, Docker, Jenkins, Linux, Git, Tableau. ML: PyTorch, TensorFlow, scikit-learn, LangChain, Open3D-ML, CLIP, BLIP, YOLO. (Kotlin and Swift come from GitHub; Matt confirms.)

### Beyond Code
Impulse dance club (core member and treasurer), Synergy tech fest organising committee, gym, sports (NBA, football), music, books with a short reading list, travel. No numbers.

### Contact
Email, LinkedIn, GitHub, and the CV PDF (compiled from the LaTeX resume; Matt replaces the file when he updates it).

## 6. Approaches considered

1. **Full 3D site.** The whole page lives in Three.js. Most dramatic, but heavy and risky on phones, poor for readable text and accessibility, and slowest to build.
2. **Illustrated 2D scene.** Parallax illustration with CSS and canvas rain, normal page after. Light and reliable, but not truly 3D and the "camera pushes into the screen" moment is a fake zoom.
3. **3D for the first screen only, then a normal page. (Chosen by Matt.)** Real 3D desk, CRT and rain with a camera push-in on click, then a handoff to a regular DOM page for everything else. A still image replaces the 3D on weak devices. Trade-off: the camera-to-DOM handoff needs careful polish.

## 7. Technical direction (builder's calls, not agreed by Matt unless marked)

- Framework: Next.js with TypeScript on Vercel (free tier, Matt agreed to Vercel). Custom domain later; do not use "mattjoseph" in any domain.
- 3D first screen: React Three Fiber with Three.js. The Three.js animation skill (`threejs-animation`) is installed in `.claude/skills/`. Rain, glass and light effects may use shaders. A pre-rendered still of the same scene is the fallback and also the loading placeholder.
- UI animation: Motion (motion.dev) for layout animations, shared-element morphs and scroll effects; anime.js for the cursor-swarm choreography and SVG work. GSAP is dropped to avoid duplicate libraries (my earlier suggestion; Matt's new list supersedes it).
- Mascot: sprite sheets drawn on canvas or CSS sprites, driven by a small state machine (idle, look, nod, shrug, dance, hop). Not Rive (pixel art).
- Thinking orbs: the "thinking orbs" React component (yogesharc, 21st.dev, about 3.8 KB, canvas) wherever an agent or loading state fits. Verify its licence before use.
- Sound: small audio sprites, loaded lazily after first click; Web Audio or HTML audio.
- Demos: free-tier hosting only (Streamlit/HF-style for Vestique, a pre-run or small hosted CRAS). Recordings for Traffic and Legal. Expect cold starts; show a thinking orb while a demo wakes.
- Accessibility: keyboard-reachable hotspots and dock, visible focus, reduced-motion path, text contrast against the palette (Olive Wood never carries text), semantic HTML underneath the 3D, alt text on mockups.

## 8. Inspiration sources (for ideas, not dependencies)

Matt named these. Use them to find ideas; copy no code or art without checking the licence.
- Animation ideas: anime.js, React Bits, Motion, Motion Primitives.
- Illustration and icon inspiration: Open Peeps, 3dicons, unDraw. Check each licence before using any asset directly.
- Section and component ideas: 21st.dev, shadcn/ui, Aceternity UI, Magic UI.
- Real-site references: Mobbin, Httpster, Land-book, Component Gallery.
- Scene reference: felixrieseberg.com (3D room with an automatic fallback to a static page on weak devices).

## 9. Honesty rules for copy

- Remove all numbers taken from the resume: the 50+ users, 30%, 10+ sources, 8+ dashboards, 100+ users, 10%, 82.5% Recall@5, the 9-rule count, and the leadership counts (15-member crew, 10+ events, 20+ performances, 3,000+ attendees, 20+ events). The site uses none of them unless Matt later restores a specific number he can defend.
- Numbers allowed: ones verifiable from a public source or Matt's own project documents, such as the 217-person survey, the 91% verifiable-citations finding (stated for the survey population), release version numbers, and counts visible in a repo.
- Never write observations, user quotes or origins Matt did not provide. The Traffic card is framed as a design motivation and a simulator.
- The legal project is a team project; credit the team.

## 10. How the work is built (process)

- Use cmux for build work: separate panes for the dev server and tests, and the cmux browser for looking at the running site and checking rendering.
- Verify the result in a real browser before claiming it works, including a phone-size viewport and a reduced-motion check.
- Mockups from brainstorming live in `.superpowers/brainstorm/`; add that folder to `.gitignore`.

## 11. Open items left to the builder

- Final fonts (with Matt consulted) and final neon wording.
- Exact mascot art: sprite size, frame set, outfits, based on Matt's photo.
- Which projects get a live demo versus a recording, depending on hosting cost and effort.
- CRAS demo shape (pre-run scenario versus small hosted instance).
- Sound asset sourcing (licence-safe or self-made).
- Whether Kaizen gets a browser sandbox with sample data.
- The final "what I do best" line and the three proof points on Home (proposals above).
- Hosting steps, repo creation and redirecting the old `Resume` Pages site.

## 12. Calls made after the builder check (my calls, marked for Matt to check)

- **Phones are the primary recruiter path.** The still-image path is built first-class, not as an edge case. The still image keeps the six desk hotspots as tappable regions. On phones the swarm runs as a lightweight CSS/canvas version (no WebGL). Weak-device detection: viewport width, `prefers-reduced-motion`, `deviceMemory`/hardware concurrency, and a short frame-rate probe on load; any one failing selects the still path.
- **Mascot v1.** Start with a placeholder character so the animation hooks and layout can be built before the photo arrives. Minimum states for done: idle, look-at-cursor, nod, shrug, dance, hop, plus four face expressions (neutral, happy, surprised, thinking). Photo-based art replaces the placeholder when Matt sends the photo; the pipeline must make that a drop-in swap.
- **Layout contract.** The home screen is a designed composition with named slots (title, tagline, statement, proof points, calls to action, dock) around the central mascot on desktop, and a single-column flow on phones. The mascot's hop positions are predefined per-section anchors, not runtime collision detection. The mockups in `.superpowers/brainstorm/8938-1796215477/content/` (notably `first-screen-green-warm.html` for the room, `red-crt.html` for the red CRT, `palettes.html` for the built-screen preview) show direction only; the final palette is the five-colour set in section 4, which supersedes the colours in those mockups.
- **Repo and tooling.** The Portfolio folder is empty of code; start a fresh Next.js app with TypeScript and pnpm on the current Node LTS, using static generation for content so the no-JS page works. A few unit tests for the mascot state machine and device detection, and a Playwright smoke test for the intro skip, the dock and the reduced-motion path.
- **Thinking orbs licence.** Check the licence first. If it can't be used, write a small canvas orb component instead.
- **3D art source (Matt chose a).** Code-built scene with careful lighting, shaders and rain, in a stylised look. Use a free, CC0 or clearly licensed model only where it clearly beats a code-built one (the CRT is the likely case); record each model's source and licence in the repo. The fallback still image is a capture of the R3F scene itself.
- **Project recordings (Matt chose placeholders).** Cards for Traffic and Legal ship with clearly marked placeholder media; Matt drops in real recordings later. The CV is compiled from his LaTeX source. Kaizen and Unfog link to their existing GitHub releases.

## 13. Privacy of Matt's photos

Matt will share personal photos to base the mascot on. Rules:
- Photos are used only locally, to draw the mascot. They are never uploaded to any external service, image generator, search tool or published page, and never included in the site or the repo.
- Originals live outside the app source (a local folder that is excluded from version control and from every build and deploy), and are never referenced by the site.
- Only the derived pixel art is shipped. It must not be reversible to a recognisable photo; keep it low-resolution and stylised.
- Strip metadata (EXIF, location) from any image that does get used, and keep the originals out of the repo from the start with a `.gitignore` entry set before any git history exists.
- The brainstorm mockups in `.superpowers/brainstorm/` are also kept out of version control.
- Matt decides if and when the original photos are deleted from the working folder.
