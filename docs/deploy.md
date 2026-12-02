# Deploying the portfolio

The site is a standard Next.js app. Vercel's free Hobby tier is enough; no environment variables or secrets are needed.

## First deploy (Matt)

1. Go to https://vercel.com/new and sign in with GitHub (account MJTheGreat3).
2. Import the repository `MJTheGreat3/portfolio`. Keep the detected settings (framework Next.js, build `pnpm build`).
3. Click Deploy. Every push to `main` redeploys automatically after that.
4. Note the URL (something like `portfolio-<hash>.vercel.app`; you can rename the project to get a cleaner `.vercel.app` name).

## After the first deploy

- Check the live site on a laptop and a phone: the intro plays and can be skipped, a second visit lands straight on the page, the mute button works, the phone shows the still desk, and Download CV works.
- Run Lighthouse (Chrome DevTools, mobile) and note the scores here.
- Add the URL to the GitHub profile bio, LinkedIn and the CV (`cv/resume.tex`, then `scripts/build-cv.sh`).
- Archive the old `Resume` repository and replace its `index.html` with a redirect to the new URL before archiving:
  `<meta http-equiv="refresh" content="0; url=https://YOUR-URL">`

## Later

- Buy a custom domain (never "mattjoseph"; use "Matt" or "Mathew Joseph") and add it in Vercel under Project → Domains.

## Updating content

- Copy lives in `content/`. Tests in `tests/content.test.ts` block resume numbers, "Matt Joseph" and "Matthew".
- CV: edit `cv/resume.tex`, then run `scripts/build-cv.sh` (needs `brew install tectonic`).
- Still image of the desk: `pnpm build && pnpm start -p 3100`, then `pnpm dlx tsx scripts/capture-still.ts`.
- Mascot art: `lib/mascot/sprites/matt.ts`.

## Verification log

| Date | URL | Check | Result |
|---|---|---|---|
| | | | |
