import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base, so the site works at username.github.io/<any-repo-name>/
export default defineConfig({ base: './', plugins: [react()] });
