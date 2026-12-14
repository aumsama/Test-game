/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Images and fonts live in /assets. base './' keeps every URL relative so the same build runs from a play link,
// e.g. assets/catalog/items/grill_01_card.png -> `${import.meta.env.BASE_URL}catalog/items/grill_01_card.png`.
export default defineConfig({
  plugins: [react()],
  base: './',
  publicDir: 'assets',
  server: { host: true },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
