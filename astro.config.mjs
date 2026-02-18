// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://oregonsmbdirectory.com',
  output: 'server',

  adapter: cloudflare({
    platformProxy: {
      enabled: true
    },
    imageService: 'passthrough'
  }),

  integrations: [react(), mdx()],

  vite: {
    plugins: [tailwindcss()],
  },
});