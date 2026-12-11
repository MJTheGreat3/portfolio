# Deploying the portfolio

The site is a standard Next.js app. Vercel's free Hobby tier is enough; no environment variables or secrets are needed.

## First deploy (Matt)

1. Go to https://vercel.com/new and sign in with GitHub (account MJTheGreat3).
2. Import the repository `MJTheGreat3/portfolio`. Keep the detected settings (framework Next.js, build `pnpm build`).
3. Click Deploy. Every push to `main` redeploys automatically after that.
4. Note the URL (something like `portfolio-<hash>.vercel.app`; you can rename the project to get a cleaner `.vercel.app` name).

## After the first deploy

- Check the live site on a laptop and a phone: the intro plays and can be skipped, a reload goes back to the desk, the mute button works, the phone shows the still desk, and Download CV works.
- Run Lighthouse (Chrome DevTools, mobile) and note the scores here.
- Add the URL to the GitHub profile bio, LinkedIn and the CV (`cv/resume.tex`, then `scripts/build-cv.sh`).
- Archive the old `Resume` repository and replace its `index.html` with a redirect to the new URL before archiving:
  `<meta http-equiv="refresh" content="0; url=https://YOUR-URL">`

## Later

- Buy a custom domain (never "mattjoseph"; use "Matt" or "Mathew Joseph") and add it in Vercel under Project → Domains.

## Updating content

- Copy lives in `content/`. Tests in `tests/content.test.ts` block resume numbers, "Matt Joseph" and "Matthew".
- CV: edit `cv/resume.tex`, then run `scripts/build-cv.sh` (needs `brew install tectonic`).
- Desk photo: sources live in `assets-src/` (not in git). Export with `cwebp -q 90 -metadata none` to `public/desk/wide.webp`, and the monitor crop (x 900, y 380, 890×700, upscaled 2× in Upscayl) to `public/desk/close.webp`. If the photo changes, re-measure the rects in `lib/desk.ts` and `lib/hotspots.ts`.
- Mascot art: `lib/mascot/sprites/matt.ts`.

## Verification log

| Date | URL | Check | Result |
|---|---|---|---|
| 2026-12-03 | https://portfolio-flax-one-36.vercel.app | Deployed with `vercel --prod`, project linked to the GitHub repo | Ready |
| 2026-12-03 | same | `/`, `/cv.pdf`, `/scene-still.jpg` | all 200 |
| 2026-12-03 | same | Headless Chromium, 1440x900 and iPhone 13: desk renders, Skip intro builds the page | no console errors |
| 2026-12-03 | same | Lighthouse mobile (headless) | Performance 73, Accessibility 100, Best practices 96, SEO 100; LCP 1.8 s, TBT 1,600 ms, CLS 0 |
| 2026-12-03 | same | Lighthouse mobile, 3 reruns (the 73 above was a noisy first run; local build also 98) | Performance 98, 99, 99; TBT 20-30 ms; LCP 2.1-2.3 s |
| 2026-12-03 | same | Site CV trimmed: no phone number or resume figures (checked with pdftotext) | done |
| | | Real-GPU fps check, mute, reload on a real phone | not done yet |
