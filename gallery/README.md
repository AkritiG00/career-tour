# Career gallery

A 3D portfolio: a round orange gallery with 15 curved panels in five chapters, and a guide who turns to face whatever you are looking at.
Built with React, Three.js (React Three Fiber) and Tailwind CSS.

- `src/data.ts`: all words, numbers and links. Start here.
- `src/knowledge.ts`: everything the chatbot can answer. Add an entry to teach it something new.
- `src/Chat.tsx`: the chat window
- `src/textures.ts`: panel colours and drawings
- `src/Scene.tsx`: room, panels, lights and camera
- `src/Guide.tsx`: the character
- `src/Overlay.tsx`: controls, minimap, detail drawer, loading screen

## Run it
    npm install
    npm run dev

## Controls
Scroll or swipe to walk, click a panel to step closer. Arrow keys move, Enter opens, Escape goes back.

## Put it online
It deploys with the career tour, from the workflow in the main folder.
