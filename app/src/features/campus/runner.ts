import type { Exercise, Result } from '../../domain/campus/labs';
const workerProgram = String.raw `
let logs=[];const log=(...args)=>{if(logs.length<50)logs.push(args.map(x=>String(x)).join(' ').slice(0,1000))};
console.log=console.warn=console.error=log;
const canonical=v=>JSON.stringify(v&&typeof v==='object'?(Array.isArray(v)?v.map(x=>JSON.parse(canonical(x))):Object.fromEntries(Object.keys(v).sort().map(k=>[k,JSON.parse(canonical(v[k]))]))):v);
onmessage=async event=>{const job=event.data,urls={},nativeFetch=self.fetch.bind(self),nativeImport=self.importScripts.bind(self);
try{
 for(const [name,bytes] of Object.entries(job.assets||{}))urls[name]=URL.createObjectURL(new Blob([bytes],{type:name.endsWith('.js')?'text/javascript':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}));
 const resolve=url=>{const text=String(url),name=text.split('/').pop().split('?')[0];if(Object.values(urls).includes(text))return text;if(urls[name])return urls[name];throw Error('Network access is disabled in this practice runner.');};
 self.fetch=(url,opts)=>{try{return nativeFetch(resolve(url instanceof Request?url.url:url),opts)}catch(e){return Promise.reject(e)}};
 self.importScripts=(...args)=>nativeImport(...args.map(resolve));
 let py,SQL;
 if(job.language==='python'){nativeImport(urls['pyodide.js']);py=await loadPyodide({indexURL:'https://runtime.invalid/',lockFileURL:urls['pyodide-lock.json'],stdLibURL:urls['python_stdlib.zip']});py.setStdout({batched:log});py.setStderr({batched:log});}
 if(job.language==='sql'){nativeImport(urls['sql-wasm.js']);SQL=await initSqlJs({locateFile:name=>urls[name]});}
 postMessage({type:'executing'});
 const results=[];
 for(const fixture of job.cases){let actual=null,error;
  try{
   if(job.language==='javascript'){actual=await new Function('input','"use strict";\n'+job.code+'\nreturn solve(input);')(structuredClone(fixture.input));}
   if(job.language==='python'){py.globals.set('__orbit_code',job.code);py.globals.set('__orbit_input',JSON.stringify(fixture.input));const out=await py.runPythonAsync('import json\n__orbit_ns = {}\nexec(__orbit_code, __orbit_ns)\njson.dumps(__orbit_ns["solve"](json.loads(__orbit_input)), allow_nan=False)');actual=JSON.parse(out);}
   if(job.language==='sql'){const db=new SQL.Database();try{db.run(fixture.setup||job.setup||'');const rows=db.exec(job.code);actual=rows.length?rows[rows.length-1]:null;if(actual)actual={columns:actual.columns,values:actual.values};}finally{db.close();}}
   if(JSON.stringify(actual)?.length>64000)throw Error('Output exceeds the 64 KB practice limit.');
  }catch(e){error=String(e.message||e).slice(0,2000)}
  results.push({name:fixture.name,actual,expected:fixture.expected,pass:!error&&canonical(actual)===canonical(fixture.expected),...(error?{error}:{})});
 }
 postMessage({type:'done',results,logs});
}catch(e){postMessage({type:'error',error:String(e.message||e).slice(0,2000)});}
};`;
const shell = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src blob:"><script>let worker;onmessage=e=>{if(e.source!==parent||!e.data||e.data.type!=='run')return;worker?.terminate();worker=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(workerProgram)}],{type:'text/javascript'})));worker.onmessage=m=>parent.postMessage(m.data,'*');worker.onerror=()=>parent.postMessage({type:'error',error:'The isolated runner could not start.'},'*');worker.postMessage(e.data.job);};parent.postMessage({type:'ready'},'*');</script>`;
const assets = new Map<string, Promise<Record<string, ArrayBuffer>>>();
async function runtime(language: string): Promise<Record<string, ArrayBuffer>> { if (language === 'javascript')
    return {}; if (!assets.has(language)) {
    const names = language === 'python' ? ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'] : ['sql-wasm.js', 'sql-wasm.wasm'];
    assets.set(language, Promise.all(names.map(async (name) => { const response = await fetch(new URL(`vendor/${language === 'python' ? 'python' : 'sql'}/${name}`, document.baseURI), { signal: AbortSignal.timeout(45000) }); if (!response.ok)
        throw Error('Practice runtime unavailable. Reload or export your code and try again.'); return [name, await response.arrayBuffer()] as const; })).then(rows => Object.fromEntries(rows)).catch(e => { assets.delete(language); throw e; }));
} return assets.get(language)!; }
export async function execute(frame: HTMLIFrameElement, exercise: Exercise, code: string, onStage: (stage: string) => void, signal?: AbortSignal): Promise<{
    results: Result[];
    logs: string[];
}> {
    onStage(exercise.language === 'javascript' ? 'Starting isolated JavaScript…' : `Loading local ${exercise.language === 'python' ? 'Python (first use may take a moment)' : 'SQLite'} runtime…`);
    const pending = runtime(exercise.language);
    const files = await new Promise<Record<string, ArrayBuffer>>((resolve, reject) => { const abort = () => reject(Error('Execution cancelled.')); if (signal?.aborted)
        return abort(); signal?.addEventListener('abort', abort, { once: true }); pending.then(value => { signal?.removeEventListener('abort', abort); resolve(value); }, e => { signal?.removeEventListener('abort', abort); reject(e); }); });
    if (signal?.aborted)
        throw Error('Execution cancelled.');
    return new Promise((resolve, reject) => {
        let timer: ReturnType<typeof setTimeout>;
        const cleanup = () => { clearTimeout(timer); removeEventListener('message', message); frame.srcdoc = ''; signal?.removeEventListener('abort', abort); };
        const finish = (error?: string, result?: {
            results: Result[];
            logs: string[];
        }) => { cleanup(); if (error)
            reject(Error(error));
        else
            resolve(result!); };
        const abort = () => finish('Execution cancelled.');
        signal?.addEventListener('abort', abort, { once: true });
        const message = (event: MessageEvent) => {
            if (event.source !== frame.contentWindow || !event.data)
                return;
            const data = event.data;
            if (data.type === 'ready')
                frame.contentWindow?.postMessage({ type: 'run', job: { language: exercise.language, code, cases: exercise.cases, setup: exercise.setup, assets: files } }, '*');
            if (data.type === 'executing') {
                onStage('Running fixture tests…');
                clearTimeout(timer);
                timer = setTimeout(() => finish('Execution stopped after 2 seconds. Check for an infinite loop.'), 2000);
            }
            if (data.type === 'error')
                finish(String(data.error));
            if (data.type === 'done' && Array.isArray(data.results))
                finish(undefined, { results: data.results, logs: Array.isArray(data.logs) ? data.logs : [] });
        };
        addEventListener('message', message);
        timer = setTimeout(() => finish('Runtime start timed out. Your code remains in the editor.'), 90000);
        frame.srcdoc = shell;
    });
}
