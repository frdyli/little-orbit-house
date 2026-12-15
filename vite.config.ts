import {defineConfig,type Plugin} from 'vite';
import react from '@vitejs/plugin-react';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
// Development serves the same public snapshots and prebuilt 3D bundle as Pages.
const publicContent:Plugin={
  name:'orbit-public-content',
  configureServer(server){
    for(const folder of ['data','play'])server.middlewares.use('/'+folder,async(req,res,next)=>{
      const filename=new URL(req.url||'/', 'http://localhost').pathname.slice(1)||(folder==='play'?'index.html':'');
      if(!/^[a-zA-Z0-9_-]+\.(json|html|css|js)$/.test(filename))return next();
      try{
        const body=await readFile(resolve('site',folder,filename));
        const ext=filename.split('.').pop()!;
        res.setHeader('Content-Type',({json:'application/json',html:'text/html',css:'text/css',js:'text/javascript'} as Record<string,string>)[ext]);
        res.end(body);
      }catch{next()}
    });
  }
};
export default defineConfig({root:'app',base:'./',plugins:[publicContent,react()],publicDir:false,build:{outDir:'../site',emptyOutDir:false,assetsDir:'assets',target:'es2022'}});
