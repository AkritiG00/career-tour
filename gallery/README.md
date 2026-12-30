# Career gallery

A 3D portfolio: a round orange gallery with 15 curved panels in five chapters, and a guide who turns to face whatever you are looking at.
Built with React, Three.js (React Three Fiber) and Tailwind CSS.

- `src/data.ts`: all words, numbers and links. Start here.
- `src/knowledge.ts`: everything the chatbot can answer. Add an entry to teach it something new.
- `src/Chat.tsx`: the chat window
- `src/textures.ts`: panel colours and drawings
- `src/Scene.tsx`: room, panels, lights and camera
- `src/voxel.ts`: characters and objects, built from cubes in code
- `src/Game.tsx`: walking characters, stars, confetti
- `src/rig.ts`: movement and camera springs
- `src/Overlay.tsx`: controls, minimap, detail drawer, loading screen

## Run it
    npm install
    npm run dev

## Controls
Walk with the arrow keys or WASD, or drag anywhere on a phone. Space jumps, E reads the nearest panel, Escape goes back. Clicking a panel, the arrows or the minimap walks there for you.

## Email address
Shown only if the repo variable `CONTACT_EMAIL` is set: Settings > Secrets and variables > Actions > Variables.

## Put it online
It deploys with the career tour, from the workflow in the main folder.
