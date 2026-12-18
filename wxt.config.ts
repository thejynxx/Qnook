import { defineConfig } from 'wxt';

// The manifest is generated from this file. The version comes from package.json only.
export default defineConfig({
  manifest: {
    name: 'Qnook',
    description:
      'A music-app-style layout for YouTube: library, queue and a player bar that stays put. Independent open-source project.',
    permissions: ['storage'],
    web_accessible_resources: [
      {
        resources: ['fonts/*.woff2'],
        matches: ['https://www.youtube.com/*'],
      },
    ],
    action: {
      default_title: 'Qnook',
    },
  },
});
