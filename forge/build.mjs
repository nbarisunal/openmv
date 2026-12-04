// Builds forge/index.html from src/ (page content only: the Artifact host adds the document skeleton).
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const dir=dirname(fileURLToPath(import.meta.url));const src=join(dir,'src');
const files=readdirSync(src).sort();
const head=files.filter(f=>f.endsWith('.html')).map(f=>readFileSync(join(src,f),'utf8')).join('\n');
const js=files.filter(f=>f.endsWith('.js')).map(f=>`/* ---- ${f} ---- */\n`+readFileSync(join(src,f),'utf8')).join('\n');
const body=`<main id="view"></main>
<div id="wbar" hidden></div>
<nav id="tabs"></nav>
<div id="wo" class="wo" hidden></div>
<div id="rest" hidden></div>
<div id="scrim" hidden></div>
<section id="sheet" hidden role="dialog" aria-modal="true"></section>
<div id="toast" hidden role="status"></div>`;
const out=`${head}\n${body}\n<script>\n"use strict";\n${js.replace(/<\/script/gi,'<\\/script')}\n</script>\n`;
writeFileSync(join(dir,'index.html'),out);console.log('index.html',(out.length/1024).toFixed(1)+' KB');
