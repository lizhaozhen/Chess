import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is published on GitHub Pages at https://<user>.github.io/Chess/,
// so every file path starts with /Chess/.
export default defineConfig({ base: '/Chess/', plugins: [react()] });
