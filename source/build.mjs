// Builds the static site into dist/. `npm run dev` also serves it at http://localhost:8080
// `npm run release` also copies the result to the top of the repository, which is what GitHub Pages serves.
import {build} from 'esbuild';
import {cpSync,rmSync,readFileSync,writeFileSync,existsSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {join,extname} from 'node:path';
rmSync('dist',{recursive:true,force:true});
for(const d of ['img','fonts','css'])cpSync(`src/${d}`,`dist/${d}`,{recursive:true});
cpSync('src/site.webmanifest','dist/site.webmanifest');
await build({entryPoints:['src/js/landing.js','src/js/builder.js'],bundle:true,splitting:true,format:'esm',minify:true,target:['es2020','safari15'],outdir:'dist/js',chunkNames:'chunk-[name]-[hash]',logLevel:'warning',legalComments:'linked'});
for(const f of ['css/site.css','css/build.css']){const r=await build({entryPoints:['src/'+f],minify:true,write:false,bundle:false});writeFileSync('dist/'+f,r.outputFiles[0].text)}
const v=f=>createHash('sha1').update(readFileSync('dist/'+f)).digest('hex').slice(0,8);
/* SITE is the public address, used by link previews. Search engines are kept out until INDEX=yes. */
const SITE=(process.env.SITE||'https://hailymeyer.github.io/Toolbox-Body-Microsite/').replace(/\/*$/,'/'),INDEX=process.env.INDEX=='yes';
for(const f of ['index.html','build.html'])writeFileSync('dist/'+f,readFileSync('src/'+f,'utf8').replaceAll('%SITE%',SITE).replaceAll('%ROBOTS%',INDEX?'':'<meta name="robots" content="noindex,nofollow">').replace(/(css\/[\w-]+\.css|js\/[\w-]+\.js)"/g,(_,p)=>`${p}?v=${v(p)}"`));
writeFileSync('dist/robots.txt',INDEX?'User-agent: *\nAllow: /\n':'User-agent: *\nDisallow:\n');writeFileSync('dist/.nojekyll','');
if(process.argv.includes('--release')){for(const f of ['index.html','build.html','robots.txt','site.webmanifest','.nojekyll','css','js','img','fonts']){rmSync('../'+f,{recursive:true,force:true});cpSync('dist/'+f,'../'+f,{recursive:true})}console.log('copied to the top of the repository')}
console.log('dist ready');
if(process.argv.includes('--serve')){const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
  createServer((q,r)=>{let p=join('dist',decodeURIComponent(new URL(q.url,'http://x').pathname));if(existsSync(p)&&statSync(p).isDirectory())p=join(p,'index.html');if(!existsSync(p)){r.writeHead(404);return r.end('Not found')}r.writeHead(200,{'content-type':T[extname(p)]||'application/octet-stream'});r.end(readFileSync(p))}).listen(8080,()=>console.log('http://localhost:8080'))}
