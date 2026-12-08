import fs from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import YAML from 'yaml';

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

/**
 * Content files imported with `?data` (src/lib/content.ts, src/lib/translations/)
 * arrive already parsed: a Markdown file's front matter, or a YAML file, as
 * JSON. Parsing at build time keeps the YAML parser out of the browser.
 */
function contentData(): Plugin {
  return {
    name: 'hda-content-data',
    enforce: 'pre',
    load(id) {
      const [file, query] = id.split('?');
      if (query !== 'data') return;
      const raw = fs.readFileSync(file, 'utf8');
      const source = file.endsWith('.md') ? (FRONT_MATTER.exec(raw)?.[1] ?? '') : raw;
      const data = (YAML.parse(source) as unknown) ?? {};
      return { code: `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});`, map: null };
    },
  };
}

// Libraries go in their own files, apart from the site's code and content.
// They rarely change, so returning visitors keep them cached when the content
// is edited, and the browser downloads them in parallel. Only scripts are
// split: the styles stay in one file, in the order App.tsx imports them.
const vendor = (name: string, packages: RegExp) => ({
  name,
  test: (id: string) => !/\.css($|\?)/.test(id) && packages.test(id),
});
const vendorChunks = [
  vendor('react', /node_modules[\\/](react|react-dom|scheduler|react-router|cookie|set-cookie-parser)[\\/]/),
  vendor('mantine', /node_modules[\\/](@mantine|@floating-ui|@tabler|clsx|tabbable|react-remove-scroll|react-remove-scroll-bar|react-style-singleton|react-number-format|react-textarea-autosize|use-callback-ref|use-sidecar|get-nonce|detect-node-es|tslib|type-fest)[\\/]/),
  vendor('markdown', /node_modules[\\/]/),
];

export default defineConfig(({ isSsrBuild }) => ({
  // BASE_PATH serves the site from a sub-path, e.g. /hda-website on
  // username.github.io before the custom domain is set. Leave it unset for a domain root.
  base: `${(process.env.BASE_PATH ?? '').replace(/\/$/, '')}/`,
  plugins: [contentData(), react()],
  // The footer's copyright year, fixed at build time so the prerendered HTML
  // and the browser always agree.
  define: { 'import.meta.env.VITE_BUILD_YEAR': JSON.stringify(String(new Date().getFullYear())) },
  build: {
    // scripts/prerender.mjs reads the manifest to preload each page's language chunk.
    manifest: true,
    rolldownOptions: isSsrBuild ? {} : { output: { codeSplitting: { groups: vendorChunks } } },
  },
}));
