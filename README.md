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

## Live links
- Career tour: https://akritig00.github.io/career-tour/
- 3D career gallery: https://akritig00.github.io/career-tour/gallery/

Every push to `main` rebuilds both sites and updates the `gh-pages` branch, which GitHub Pages serves. Don't edit that branch by hand.
