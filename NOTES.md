# Portfolio notes: Mathew Joseph

Sources: GitHub API (MJTheGreat3, fetched 2026-12-02), pasted LaTeX resume. LinkedIn could not be read (HTTP 999 bot block); nothing below comes from it.

## Identity
- Naming rule: use either "Matt" or "Mathew Joseph", never "Matt Joseph".
- Legal name Mathew Joseph; prefers to go by "Matt" (confirmed). Use "Matt" in site copy, "Mathew Joseph" where a formal/legal name fits (resume, footer, metadata).
- IIIT Bangalore, Integrated M.Tech CSE, Aug 2023 to present, CGPA 3.53/4.00.
- GitHub: 26 public repos, 0 followers, account created 2024-03-31, no bio, no location, no blog URL set. Very active in Sep to Dec 2026.
- Contact on resume: mathew.joseph.off@gmail.com, +91 8451910312, LinkedIn mathew--joseph.

## Voice (from GitHub profile README)
- Terminal/whoami joke style, emoji, banner.svg. Casual, confident.
- Pitch: "idea from blank page to something that actually runs"; architecture and data flow from the ground up; fast prototyper; comfortable throwing approaches away; deliberately picks projects outside comfort zone; does not stay in one lane (CV, rule engines, legal NLP, audio).
- README "favorites" list: NyAI/legal NLP, Kaizen, Vestique, Traffic Management System, CRAS, Alexa+ MCP, Audio Editor.

## Experience
- ENAM Holdings, SDE Intern, Mumbai, Jun to Aug 2025. Secure multi-user cloud web platform, RBAC and sessions, 50+ concurrent users. Fault-tolerant scrapers across 10+ sources, about 30% lower collection latency. Repo link on resume: MJTheGreat3/deploy_enam (not in public repo list, probably private).
- Piramal Realty, Data Visualization Engineer Intern, Mumbai, Jun to Aug 2024. Qlik to Tableau migration, 8+ dashboards for leadership. Workflow tooling plus MS Project email reminders, 100+ users, about 10% fewer missed deadlines.

## Projects (resume plus GitHub)
Strongest, on resume now:
- Vestique: multimodal fashion visual search. YOLO + BLIP(2) + CLIP, contrastive fine-tune, ANN search, Pinecone, Streamlit. 82.5% Recall@5. Repo MJTheGreat3/Vestique.
- Traffic Management System: 3-service event-driven, C++20, PostgreSQL triggers, 9-rule ECA engine. README says C++ simulator plus Go backend; resume omits Go. Repo under Dheeraj-Murthy/dm (collaborator account).
- Legal Judgment Retrieval / RAG ("NyAI"): Indian Supreme Court judgments, embeddings, PostgreSQL, structure-aware parsing. Repo Dheeraj-Murthy/NLP_PE. Ongoing.
- CRAS, Contamination Risk Analysis System: QGIS, PostGIS, pgRouting, React, Bangalore, 5+ geospatial datasets, flags exposed hospitals, schools, residences. Repo MJTheGreat3/CRAS (1 star).

On resume history, commented out:
- NHPC: HPC network simulation in NS-3, 14 nodes, 16 links, 30 UDP flows, 4 routing schemes, 12 metrics (Dheeraj-Murthy/NHPC-project).
- AI Video Interview Assessor: React Native, Express, SQL, Plugin Live Hackathon, GenAI reports, claimed about 60% less manual screening.
- Audio Editor: Java Swing + C++ DSP via JNI, 10 effects, 30 min audio in under 1 s (Dheeraj-Murthy/AudioEditor).

In GitHub but missing from resume (newer or side work, good portfolio material):
- Kaizen: local-first life tracker, desktop plus Android, Tauri 2 + React, encrypted, offline-first, synced with no server. Tracks CP practice, gym, tasks, finance, habits, focus timer. Pushed 2026-11-03. Looks like the flagship personal project.
- Waldo: lost-and-found with image-based matching, DevSecOps and MLOps pipeline. Most recent push (2026-12-02), in progress.
- Unfog: Android (Kotlin) travel journal, records routes, trip photos, maps explored territory.
- Branch: macOS (Swift) control panel for scheduled folder backups to OneDrive.
- polnbdnet-sar-despeckling: PolSAR speckle reduction, NBDNet, Keras/TensorFlow, UAVSAR quad-pol data.
- Alexa-Meeting-MCP: MCP server, meeting notes to Linear issues, Notion summaries, Slack alerts.
- HealthInsight: medical report analysis, AI insights, biomarker trends, consent-based provider access.
- CommDir: community membership directory, family grouping, admin and member roles.
- Course work: MIPS_Proc and IAS_Proc (C++ CPU simulators), Point-Cloud-Segmentation (KPConv, Open3D-ML), VR_MiniProject1 (CNNs on DeepFashion2), winter25 (21 Projects 21 Days), DailyUIChallenge.
- DevOps exercises (Jenkins, CalcIt, se_lab_cicd and similar): filler, probably leave off the site.
- Existing "Resume" repo: "personal portfolio and resume website, including a downloadable CV" (CSS). An earlier portfolio exists; worth reading before starting over.

## Skills
- Languages: C, C++, Python, Java, JavaScript, TypeScript, Lua, SQL, HTML, CSS. GitHub also shows Kotlin and Swift (not on resume).
- Stack: Spring Boot, Node/Express, React, React Native, Tauri, PostgreSQL/PostGIS, MongoDB, Docker, Jenkins.
- ML: PyTorch, TensorFlow, scikit-learn, LangChain, Open3D-ML, CLIP/BLIP/YOLO.
- Tools: Linux, Git, Tableau, Qlik, Salesforce.

## Leadership
- Impulse (dance club), core member and treasurer, Mar 2024 to present, 15-member crew, 10+ campus events, 20+ performances.
- Synergy tech fest, organizing committee, 2024, 3,000+ attendees, 20+ technical events.
- Commented out: Bombay Technologist quantum computing review paper (Mar 2025, ISSN 0067-9925); JEE Main rank 7523, JEE Advanced rank 12462 (2023); Homi Bhabha silver medal 2019.

## Observations for site design
- Range is the story: ML/CV, systems (C++), GIS, mobile (Kotlin, Swift), local-first apps, MCP/agents, plus real internships. A grouped or filterable project view fits better than one linear list.
- Dance plus tech is an unusual combo, a personality hook.
- Several best projects live under another account (Dheeraj-Murthy). Site should link them directly; a recruiter on MJTheGreat3 will not see them.
- GitHub profile is sparse: no bio, no website, 0 followers. Portfolio URL should go in the bio.
- Inconsistencies to fix: Traffic system Go backend; Vestique BLIP vs BLIP2; CRAS "Contamination Risk Analysis System" vs "and Alert System".
- Unverified claims (no public evidence): metrics on ENAM, Piramal, interview assessor, audio editor. Keep only what he is comfortable defending.
- Missing for a portfolio: screenshots, demo links, any deployed URLs. Only repo links exist today (homepage fields empty).

## Design decisions so far (Matt's words, 2026-12-02)
- Audience: mostly recruiters, engineers should find it cool. Theme: values function (it works) and value (someone wants to use it).
- Must communicate who he is and what he does best, clearly, on the first built screen.
- Heavy focus on overall look and design. Visual companion declined; design direction stays as described.
- First screen: night-desk scene, premium background (ref felixrieseberg.com). Non-CRT desk objects express his interests.
- CRT: classic loading screen, then mascot face. Click: mascot expands to full body, screen expands, morphs into a swarm of cursors that build the page like agents. Mascot centre, things built around him. Built screen shows who he is and what he does best.
- Apple-glass UI; right-side dock with icons that expand with label on hover.
- Scroll morphs and rearranges sections seamlessly; mascot hops to corners/edges, never blocks content.
- Use "thinking orb" React components wherever they fit (candidates: 21st.dev thinking-orbs by yogesharc, @yogesharc/thinking-orbs on npm, 3.8 KB, canvas, 9 states).
- Small interaction sounds, with a visible mute button.
- Neon-sign style for big titles.
- Fonts and colours: very important, consult Matt heavily.
- Three.js animation skill installed in project (cloudai-x/threejs-skills, threejs-animation) at .claude/skills/threejs-animation.
- Demo candidates: Kaizen, Unfog (downloads exist), Vestique, CRAS (hostable), Traffic System and Legal RAG (recorded). Free-tier hosting assumed unless he says otherwise.

- LOCKED first-screen look (option A, mockup first-screen-green-warm.html): green phosphor on black CRT showing the mascot face, pale warm yellow desk lamp as main light, window on the left with night sky, stars, moon, city lights and rain, faint blue spill from window, lamp on right, mug and books, vignette. No red. No neon sign on the first screen; calm and minimal.
- Title and tagline appear only after the cursor swarm builds the screen. Tagline: "Problems in, products out". Title: "MATT" (or "Mathew Joseph" formal).
- Neon style: glass tube, as in Matt's VIBE reference photo: dark glass casing, glowing tube tracing the letter outline, bright inner core, colour shifting along the tube. Rounded bold sans (Rubik Bold in mockup). Mixed old and new feel. Neon colour (no red) still to decide.
- Fonts so far: Rubik Bold (neon title), Instrument Serif italic (accent), JetBrains Mono (screen). Not final.
- Swarm correction: mascot stays full body in the centre; cursors fill the screen around and behind him, creating the elements.

- APPROACH CHOSEN: 3D only for the first screen (React Three Fiber desk, CRT, rain, camera push-in on click), then fades to a normal DOM page (glass dock, cursor swarm, morphing sections). Mascot is a 2D animated sprite (Rive or similar). Phones and slow devices get a still image of the same scene. Builder's calls, not yet agreed: Next.js + TypeScript, React Three Fiber, GSAP, Rive.
- Matt said: do not start building anything yet. Design doc approval comes first.

- MASCOT (Q1 settled): slightly pixelated, game-style character, loosely based on Matt (he will supply a photo). Personality as proposed: curious and quick, eyes follow cursor, nods on project hover, shrugs on errors, dances in Impulse section. Needs a set of faces, outfits, movements and reactions. Pixel art means sprite sheets / canvas rather than Rive vectors (Rive call dropped, builder's call).
- Old site facts: mjthegreat3.github.io/Resume, static Bootstrap, unmaintained since 2024-06, no custom domain, spells name "Matthew", has CV.pdf and profile.png.

- PALETTE LOCKED (R2, "Red Phosphor + Amber + Cream", Matt said "option 2" after the red CRT mockup): bg black #0b0605, ink #f6ead2, mute/tan #a08a78, phosphor red #ff4a3a, amber #ffb347, cream/lamp #f3e2a9. Neon tube gradient amber to red, bright cream core. Only these colours across the site. This replaces the earlier green-phosphor choice: the CRT is now red on black. Retro-futuristic mood, scanlines and faint grid, glass UI.
- PALETTE FINAL (supersedes R2 above, Matt said "yes switch to this palette"): Black #06070E, Hot Fuchsia/coral red #F6384D (phosphor and accent), Ash Grey #ACBDBA (body text, glass UI neutral), Olive Wood #7A542E (desk and surfaces only, about 3:1 on black so never for text), Tiger Orange #F58200 (accent). Neon tube gradient Tiger Orange to red, core lightened from ash grey. The pale yellow desk lamp is lighting in the 3D scene only, not a UI colour. Only these colours across the site.
- Mascot art route: option c (hybrid). I draw a first pixel version in code from Matt's photo; Matt replaces frames he dislikes.

- ROLES TARGETED (Q4): software engineering internships and early roles with an applied ML/systems lean, plus product manager roles. Implication: project cards show product thinking too (who it is for, why, what decision was made, outcome), not only tech.

## Legal NLP / NyAI product discovery (source: /Users/mj/IIITB/Sem_7/SPM, read 2026-12-02)
- /SPM/SPM.pptx is only a lecture deck, "GenAI in Product Discovery" (course DHS303 Software Product Management, Group 2, 9 Sep 2026). It holds no results for Matt's projects; it shows he knows the discovery framework and cites Maze, McKinsey, Atlassian, CHI 2026.
- Real results are in ProductDisco_Proj.pptx ("NyAI: Product Discovery Report"), legal_tech_automation_user_needs_pain_points.md, user_personas_and_journey_maps.md, and the survey files (AI Legal Assistant User Assessment Survey, N=217, xlsx and pdf). MVP_Submission.pdf and Jira_Link.pdf not read yet.
- Team of 4: Mathew Joseph, Priyanshu Tiwari, Ayush Tiwari, M S Dheeraj Murthy. Credit as a team project; Matt's own role not yet stated.
- Survey: N=217, collected via NUSRL Ranchi law school. 88.5% law students or academics. 82%+ check multiple paid databases (SCC Online, Manupatra, Indian Kanoon). 91% say verifiable citations are most important for trusting AI. 74% of litigators say handwritten trial court records slow work (litigators are a small subgroup, about 11% of respondents, so present carefully).
- Problem clusters: fragmented search and precedent validity; hallucinated citations; one-sided output vs bilateral argument framing for moots; dense and handwritten document ingestion.
- Personas: law student/moot competitor, junior litigator, layperson. 4 "How might we" statements. Brainwriting produced 4 concepts: federated case search, citation guardrail, bilateral argument builder, trial-record OCR.
- Validation: law professor review, practitioner panel (tested citator guardrails), feasibility filter (deterministic RAG over open-ended generation). Filtered to 3 MVP pillars: federated case search, citation guardrail and citator, legal reasoning engine. Deck summary says "4 pillars" but lists 3; use 3.
- Matt's role (his words): led the survey, wrote the synthesis, "main brain behind most of the product". Safe wording: "Led the user survey and research synthesis for a team of four; drove most of the product definition."
- DESK OBJECTS (Q5): dumbbell (gym), basketball (sports), headphones on vinyl (music), dance shoes (Impulse), camera (travel, Unfog), plus a stack of books (reading; Kaizen already tracks a read list with a reading timer). Mug and plant are decoration. Each hotspot glows on hover and jumps to its section. Open: what books show (a real reading list?).
- SECTIONS (Q6, Matt said yes): Home (mascot, name, "Problems in, products out", what he does best, 3 proof points), Projects (Kaizen, Unfog, Vestique, CRAS; Traffic System and Legal RAG as reels), Experience (ENAM, Piramal), Skills, Beyond Code (dance, gym, music, sports, books with a short reading list, tech fest), Contact (CV download). One dock icon per section.
- INTRO FLOW (Q7, yes): always-visible skip. Full sequence (CRT boot, mascot face, expand, swarm builds, about 10 s) plays on first click. Repeat visitors (remembered) land on the built page; "replay intro" in the dock. Phones and reduced-motion get a short fade, plus a still image of the 3D scene.
- SOUND (Q8, yes): silent until first click, then low volume. CRT power-on hum, key ticks while cursors build, glass taps on dock, soft page-morph whoosh. Rain ambience opt-in, off by default. Speaker/mute icon in the dock, choice remembered.
- HOSTING (Q9, yes): Vercel free tier from a new repo. Archive old Resume repo; old address redirects to new site once live.
- DOMAIN (Q10): free Vercel address for now; custom domain later (avoid "mattjoseph").
- CV (Q11, yes): compile LaTeX resume to PDF, served from Contact; Matt replaces the file when updated. Name spelled "Mathew Joseph" everywhere (old site had "Matthew"); fix LinkedIn URL mismatch in reused copy.
- TRAFFIC CARD COPY (Q12b, approved by Matt): "I study in Bangalore, a city where traffic is dense and signal decisions are hard to get right. I built this with Bangalore in mind, to see how far automation could take over those decisions. Three services in C++20 react to sensor events through PostgreSQL triggers and async messaging, and a 9-rule engine decides when to extend, shorten or hold a signal. It runs as a simulator." Stack: C++20, PostgreSQL, XML. No Go (Matt confirmed; GitHub README still says Go, he should fix it). Do not claim observations or that signals in Bangalore are fixed-timer (BATCS exists). Course origin intentionally not mentioned; do not claim deployment or real data.
- Traffic Management System (older note): no product-discovery material found yet. Matt suggested inventing a Bangalore traffic-patterns origin story; declined, will use only true motivation.

## Project card drafts (Q13, Matt confirmed the product stories)
- Kaizen: "I wanted one place for practice, gym, tasks, money and habits without handing that data to someone else's server. Kaizen is local-first: encrypted on the device and synced between laptop and phone through Google Drive or directly over LAN, with no server of its own. Desktop (macOS) and Android, built with Tauri 2 and React." Key decision: no server of its own. Proof: releases v0.1.7 APK and DMG exist.
- Unfog: "A travel journal that shows what you have explored. It records your routes, collects trip photos, and clears the fog on the map as you cover new ground. Android, Kotlin, Jetpack Compose, MapLibre with OpenFreeMap (no API key), a home-screen widget and a live trip view." Key decision: one clear idea, the map. Proof: APK releases up to v0.5.0.
- Piramal Realty: "Leadership and several business units relied on Qlik dashboards. I led the migration to Tableau and rebuilt 8+ interactive dashboards with filters, KPIs and drill-downs. I also connected workflow tooling with MS Project to send scheduled and event-based reminders to 100+ internal users and vendors, cutting missed deadlines by about 10%." Numbers come from Matt's resume; he must be able to defend them.
- Legal NLP (NyAI): "Led the user survey (217 responses) and the research synthesis for a team of four; drove most of the product definition. Users wanted verifiable citations above all (91%), so we chose deterministic RAG over open-ended generation."

## Mascot outfits (Matt, 2026-12-02)
- Base look from his photos: dark voluminous wavy quiff, trimmed full beard, aviator sunglasses, silver chain, watch, easy grin. Photos stay outside the project folder.
- Four outfits: (1) basketball-inspired, (2) hoodie and casual, (3) professional: blazer with a good steel watch, (4) holiday. Proposed mapping, unconfirmed: hoodie = Home default, basketball = Beyond Code sports (and gym-ish energy), professional = Experience and Contact, holiday = Beyond Code travel and Unfog.
- Accessory animations proposed: aviators slide down/up, watch check when idle, chain glint on hover. Avoid the licensed Venom logo on any tee.
- Sprite palette open: skin, hair and clothing need colours outside the five-colour UI palette; proposal is a separate small sprite palette, UI stays strictly in five colours.

- OUTFITS FINAL (Q15, Matt chose b): five looks. Casual tee with silver chain and watch = Home default and CRT face. Hoodie = dance only. Basketball = sports (and gym beat). Professional blazer and steel watch = Experience and Contact. Holiday = travel and Unfog. Supersedes the earlier four-outfit mapping.

## Open items
- One-sentence identity and target role still unanswered.
- LinkedIn content: need paste or PDF export if wanted (headline, about, skills, certifications, recommendations).
- Which projects are private (deploy_enam, others).
