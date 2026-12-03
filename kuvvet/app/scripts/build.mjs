// Builds www/ for the native app from the single-file web app (../index.html).
// - wraps the page in a full HTML document with an iOS-friendly viewport
// - bundles three.js and the Barlow fonts locally so the app works offline
// - adds Capacitor's runtime so the page can reach the native plugins
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(root, 'node_modules');
const www = join(root, 'www');
const src = readFileSync(join(root, '..', 'index.html'), 'utf8');

rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, 'vendor'), { recursive: true });
mkdirSync(join(www, 'fonts'), { recursive: true });

copyFileSync(join(nm, 'three/build/three.min.js'), join(www, 'vendor/three.min.js'));
copyFileSync(join(nm, '@capacitor/core/dist/capacitor.js'), join(www, 'vendor/capacitor.js'));

// Fonts: keep only the latin + latin-ext faces (Turkish needs latin-ext), woff2 only.
let fontCss = '';
for (const [pkg, weights] of [['barlow', [400, 500, 600, 700]], ['barlow-condensed', [600, 700]]]) {
  for (const w of weights) {
    const css = readFileSync(join(nm, '@fontsource', pkg, `${w}.css`), 'utf8');
    for (const block of css.split('/*').slice(1)) {
      const name = block.slice(0, block.indexOf('*/')).trim();
      if (!/-latin(-ext)?-\d+-normal$/.test(name)) continue;
      const file = `${name}.woff2`;
      copyFileSync(join(nm, '@fontsource', pkg, 'files', file), join(www, 'fonts', file));
      const face = block.slice(block.indexOf('@font-face'));
      fontCss += face.replace(/src:[^;]+;/, `src: url(fonts/${file}) format('woff2');`) + '\n';
    }
  }
}
writeFileSync(join(www, 'fonts.css'), fontCss);

let body = src
  .replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*/, '')
  .replace(/<link href="https:\/\/fonts\.googleapis\.com\/[^"]*" rel="stylesheet">\s*/, '')
  .replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'vendor/three.min.js');

if (/https:\/\/(fonts\.googleapis|cdnjs)/.test(body)) throw new Error('external URL left in the app build');

const nativeCss = `html{-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}
body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}`;

const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="format-detection" content="telephone=no">
<link rel="stylesheet" href="fonts.css">
<style>${nativeCss}</style>
<script src="vendor/capacitor.js"></script>
</head>
<body>
${body}
</body>
</html>
`;
writeFileSync(join(www, 'index.html'), html);
console.log(`www/ built (${(html.length / 1024).toFixed(0)} KB page)`);
