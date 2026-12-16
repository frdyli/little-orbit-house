import fs from 'node:fs';
const copy=(from,to)=>{fs.mkdirSync(to,{recursive:true});for(const f of from)fs.copyFileSync(f[0],to+'/'+f[1]);};
copy(['sql-wasm.js','sql-wasm.wasm'].map(f=>['node_modules/sql.js/dist/'+f,f]),'site/vendor/sql');
copy(['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'].map(f=>['node_modules/pyodide/'+f,f]),'site/vendor/python');
copy([['node_modules/pdfjs-dist/build/pdf.worker.mjs','pdf.worker.mjs']],'site/vendor/pdf');
for(const folder of ['cmaps','standard_fonts','wasm'])fs.cpSync('node_modules/pdfjs-dist/'+folder,'site/vendor/pdf/'+folder,{recursive:true});
for(const [pkg,target] of [['pdfjs-dist','pdf'],['sql.js','sql'],['pyodide','python']]){const license=['LICENSE','LICENSE.md','LICENSE.txt'].find(n=>fs.existsSync('node_modules/'+pkg+'/'+n));if(license)fs.copyFileSync('node_modules/'+pkg+'/'+license,'site/vendor/'+target+'/LICENSE.txt');}
fs.copyFileSync('content/labs.json','site/data/labs.json');
console.log('Self-hosted PDF, Python and SQLite runtimes copied. Textbooks and code stay on the device.');
