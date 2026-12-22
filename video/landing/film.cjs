const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [,,mode,a,z,out]=process.argv;const b=await chromium.launch({args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/scene.html');await p.evaluate(()=>document.fonts.load('80px S').then(()=>document.fonts.load('80px R','₹')).then(()=>document.fonts.ready));
if(mode==='still'){for(const t of a.split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:`s${t}.jpg`,type:'jpeg',quality:85})}}
else{const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','tmp-'+out],{stdio:['pipe','inherit','inherit']});
for(let i=+a;i<+z;i++){await p.evaluate(t=>render(t),i/30);const s=await p.screenshot({type:'jpeg',quality:92});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}
f.stdin.end();await new Promise(r=>f.on('close',c=>{if(!c)require('fs').renameSync('tmp-'+out,out);r()}))}
await b.close()})()
