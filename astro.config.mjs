// @ts-check
import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import rehypeSlug from 'rehype-slug';
import { rehypeExternalDofollow } from './src/plugins/rehype-external-dofollow.mjs';

import sitemap from '@astrojs/sitemap';
import { SITEMAP_EXCLUDED_PATHS } from './src/data/content-hubs.ts';
import { buildPostLastmodMap } from './src/plugins/sitemap-lastmod.mjs';

const postLastmod = buildPostLastmodMap();

// https://astro.build/config
export default defineConfig({
  output: 'static',
  site: 'https://hotmoney.blog.br',
  trailingSlash: 'never',
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      // global.css via BaseLayout (~7.5 KiB) fica acima do limite padrão de 4 KiB
      assetsInlineLimit: 8192,
    },
  },
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeSlug, rehypeExternalDofollow],
      remarkRehype: true,
      gfm: true,
      smartypants: true,
    }),
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/$/, '') || '/';
        return !SITEMAP_EXCLUDED_PATHS.has(pathname);
      },
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const lastmod = postLastmod.get(pathname);
        // Só artigos têm data real de conteúdo. Páginas sem data ficam
        // sem lastmod, em vez de anunciar a data de cada build.
        if (lastmod) {
          item.lastmod = lastmod;
        } else {
          delete item.lastmod;
        }
        return item;
      },
    }),
  ],
});