// Bramble Outdoors copy of the Built Like That cine kit (STORY_STYLE.md). three is served from /deps/ (bramble-deps).
// node engine/cine/render.cjs episodes/<slug> stills t1 t2 ... | video [from to out.mp4]   [--scale .8]
// Run two "video" halves at once (2 cores), then concat. Whole-video time in seconds, 30 fps.
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const {chromium}=require('playwright');const ROOT=path.resolve(__dirname,'../..'),FONTS=path.join(os.homedir(),'.fonts');
const a=process.argv.slice(2);let scale=1;const r=[];for(let i=0;i<a.length;i++)a[i]==='--scale'?scale=+a[++i]:r.push(a[i]);const [ep,mode,...x]=r;
const TY={'.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf'};
const s=http.createServer((q,w)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/fonts/')?path.join(FONTS,u.slice(7)):u.startsWith('/deps/')?path.join('/home/claude/bramble-deps/node_modules',u.slice(6)):path.join(ROOT,u);fs.readFile(f,(e,d)=>{if(e){w.writeHead(404);w.end();return}w.writeHead(200,{'Content-Type':TY[path.extname(f)]||'application/octet-stream'});w.end(d)})});
s.listen(0,async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.error('page:',m.text().slice(0,400))});p.on('pageerror',e=>console.error('ERR',e.message));
await p.goto(`http://127.0.0.1:${s.address().port}/engine/cine/page.html?ep=${ep}&scale=${scale}`);await p.waitForFunction(()=>window.READY===true,null,{timeout:120000});
const D=await p.evaluate(()=>window.DUR),d=path.join(ROOT,ep);
if(mode==='stills'){fs.mkdirSync(d+'/st',{recursive:true});for(const t of x){const u=await p.evaluate(t=>window.F(t),+t);fs.writeFileSync(`${d}/st/${(+t).toFixed(2).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}}
else{const A=Math.round((+x[0]||0)*30),B=Math.round((+x[1]||D)*30),o=path.join(d,x[2]||'video.mp4'),t0=Date.now();
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',o],{stdio:['pipe','inherit','inherit']});
for(let i=A;i<B;i++){const u=await p.evaluate(t=>window.F(t),i/30);if(!ff.stdin.write(Buffer.from(u.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));if(i%60===0)console.log(i,((Date.now()-t0)/(i-A+1)|0)+'ms/f')}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('done',o)}
await b.close();s.close()});
