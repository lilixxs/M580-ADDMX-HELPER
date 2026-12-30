import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

const root = fileURLToPath(new URL('../', import.meta.url));
const htmlPath = new URL('../index.html', import.meta.url);
let html = await fs.readFile(htmlPath, 'utf8');
// Do not scan the generated stylesheet as HTML content.
const source = html.replace(/<style id="utilities">[\s\S]*?<\/style>\s*/, '');
await fs.mkdir(path.join(root, '.cache'), { recursive: true });
await fs.writeFile(path.join(root, '.cache/content.html'), source);
const input = `@import "tailwindcss" source(none);
@theme {
  --color-stone-50: #FCFBF9;
  --color-stone-100: #F3F1EA;
  --color-stone-200: #E5E2D8;
  --color-stone-300: #CFCAC0;
  --color-stone-400: #8C887E;
  --color-stone-500: #77736A;
  --color-stone-600: #5C5A54;
  --color-stone-700: #48463F;
  --color-stone-800: #282723;
  --color-stone-900: #141413;
  --color-sky-50: #FDF3EF;
  --color-sky-100: #FDF3EF;
  --color-sky-200: #F2CFC0;
  --color-sky-400: #D97757;
  --color-sky-500: #D97757;
  --color-sky-600: #BE5B3B;
  --color-sky-700: #A3472B;
}
@source "./.cache/content.html";`;
const result = await postcss([tailwindcss({ base: root, optimize: false })])
  .process(input, { from: path.join(root, 'app.css') });
const license = await fs.readFile(new URL('../node_modules/tailwindcss/LICENSE', import.meta.url), 'utf8');
const tag = `<style id="utilities">\n/*! Tailwind CSS 4.3.3\n${license}\n*/\n${result.css}\n</style>`;
if (html.includes('<style id="utilities">')) {
  html = html.replace(/<style id="utilities">[\s\S]*?<\/style>/, tag);
} else {
  html = html.replace('  <style>', `  ${tag}\n  <style>`);
}
await fs.writeFile(htmlPath, html);
console.log('Embedded local Tailwind CSS in index.html.');
