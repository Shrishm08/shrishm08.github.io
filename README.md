# Shrishti Mishra — Portfolio

An Astro portfolio with direct navigation, editorial pointer lists, a pointer-controlled 3D render sequence, and a draggable SM mark.

## Run

Install Node.js 20.19+ or 22.12+, then run:

```sh
npm install
npm run dev
```

Use `npm run build` for the static site in `dist/`. The build uses the domain root locally unless PORTFOLIO_REPOSITORY is set.

## Edit

- `src/portfolio.ts` holds POV, work, mix and Alter Ego copy.
- `src/pages/[page].astro` holds About, Resume and Contact content.
- `public/about-portrait.jpeg` is the supplied About photo.
- `public/shrishti-resume.pdf` contains the résumé pages of the supplied PDF, excluding its application letter.
- Add up to 24 images under `public/contact/` and entries in `src/contact-photos.ts`. Set each image’s `position` to its face focal point, such as `'55% 25%'`. Desktop placements are scattered and mobile uses three columns. The background remains empty until photos are supplied.
- The work gallery currently uses original typographic placeholders. Add campaign imagery and direct visual links in the next visual phase. Existing source links open in new tabs.

## Scene

`public/orbit/` contains the optimized 49-frame render sequence and hotspot coordinates. The original Blender scene and scripts are in `art/`. The midpoint script `art/render-inbetweens.py` renders the intermediate views into `render-temp/`. Run `node art/encode-inbetweens.cjs` to encode and interleave them with the original views. The generated PNGs can be removed after encoding.

Pointer motion controls the rendered 180° orbit and subtle eyelid overlay. Reduced-motion settings disable pointer-driven motion. The pixel cursor trail is hidden on touch devices.

## GitHub Pages

Place this project at the repository root and push to main. In Settings → Pages, set Source to GitHub Actions. The included workflow builds and deploys on each push to main. GitHub Actions supplies the repository name automatically.

To preview the project path locally in PowerShell, set $env:PORTFOLIO_REPOSITORY="owner/repository", then run npm run build and npm run preview. Open the URL printed by Astro. Remove the environment variable afterward with Remove-Item Env:PORTFOLIO_REPOSITORY.

For a custom domain, update site in astro.config.mjs and remove base.
