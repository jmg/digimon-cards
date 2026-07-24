import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://digimon-cards.deploycloud.app',
  integrations: [tailwind({ applyBaseStyles: false })],
});
