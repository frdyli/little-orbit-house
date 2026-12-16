import fs from 'node:fs';
const copy=(from,to)=>{fs.mkdirSync(to,{recursive:true});for(const f of from)fs.copyFileSync(f[0],to+'/'+f[1]);};
copy(['sql-wasm.js','sql-wasm.wasm'].map(f=>['node_modules/sql.js/dist/'+f,f]),'site/vendor/sql');
copy(['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'].map(f=>['node_modules/pyodide/'+f,f]),'site/vendor/python');
copy([['node_modules/pdfjs-dist/build/pdf.worker.mjs','pdf.worker.mjs']],'site/vendor/pdf');
for(const folder of ['cmaps','standard_fonts','wasm'])fs.cpSync('node_modules/pdfjs-dist/'+folder,'site/vendor/pdf/'+folder,{recursive:true});
for(const [pkg,target] of [['pdfjs-dist','pdf'],['sql.js','sql'],['pyodide','python']]){const license=['LICENSE','LICENSE.md','LICENSE.txt'].find(n=>fs.existsSync('node_modules/'+pkg+'/'+n));if(license)fs.copyFileSync('node_modules/'+pkg+'/'+license,'site/vendor/'+target+'/LICENSE.txt');}
fs.copyFileSync('content/labs.json','site/data/labs.json');
console.log('Self-hosted PDF, Python and SQLite runtimes copied. Textbooks and code stay on the device.');

fs.copyFileSync('licenses/PYODIDE-MPL-2.0.txt','site/vendor/python/LICENSE.txt');
let notices='Little Orbit third-party runtime and editor notices\n\nPyodide 0.29.3, MPL-2.0. Unmodified upstream source: https://github.com/pyodide/pyodide/tree/0.29.3\nCPython 3.13.2 source and licence: https://github.com/python/cpython/tree/v3.13.2\nPDF.js: https://github.com/mozilla/pdf.js\nsql.js: https://github.com/sql-js/sql.js\n\n';
for(const entry of fs.readdirSync('node_modules')){const roots=entry.startsWith('@')?fs.readdirSync('node_modules/'+entry).map(n=>entry+'/'+n):[entry];for(const name of roots){const dir='node_modules/'+name;if(!fs.existsSync(dir+'/package.json'))continue;const pkg=JSON.parse(fs.readFileSync(dir+'/package.json','utf8'));const license=['LICENSE','LICENSE.md','LICENSE.txt','LICENCE','license'].find(n=>fs.existsSync(dir+'/'+n));if(license)notices+='\n--- '+name+' '+pkg.version+' ('+(pkg.license||'see licence')+') ---\n'+fs.readFileSync(dir+'/'+license,'utf8')+'\n';}}
notices+='\n--- Pyodide MPL-2.0 ---\n'+fs.readFileSync('licenses/PYODIDE-MPL-2.0.txt','utf8');
fs.writeFileSync('site/third-party-notices.txt',notices);

fs.copyFileSync('licenses/CPYTHON-LICENSE.txt','site/vendor/python/CPYTHON-LICENSE.txt');
fs.appendFileSync('site/third-party-notices.txt','\n--- CPython 3.13.2 ---\n'+fs.readFileSync('licenses/CPYTHON-LICENSE.txt','utf8'));
