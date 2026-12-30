# Akriti's career tour

My CV tour animation.

An animated CV. The opening screen is a Vite + React page; the tour itself is one HTML file.

- `src/components/Hero.tsx`: opening screen copy and intro animation
- `src/components/Nav.tsx`: menu links
- `public/tour/index.html`: the tour and full CV (edit the words in `STOPS` and in the `#cv` section)

## Two sites in this repo

- Career tour: this folder, served at `/career-tour/`
- 3D career gallery: `gallery/`, served at `/career-tour/gallery/`. To run it: `cd gallery`, `npm install`, `npm run dev`.

## Run it
    npm install
    npm run dev

## Put it online
1. Push to the `main` branch.
2. In the repo, open Settings > Pages and set Source to "GitHub Actions".
3. The site deploys on every push to `main`. If the first run failed before step 2, re-run it from the Actions tab.
