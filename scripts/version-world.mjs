import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
// Pages caches static assets. Bind each reference to its actual built contents.
const versions=Object.fromEntries(['world.js','world.css'].map(file=>[file,createHash('sha256').update(readFileSync('site/play/'+file)).digest('hex').slice(0,12)]));
const path='site/play/index.html';
const html=readFileSync(path,'utf8').replace(/(href|src)="(world\.(?:js|css))(?:\?[^"\s]*)?"/g,(_,attribute,file)=>`${attribute}="${file}?v=${versions[file]}"`);
writeFileSync(path,html);
