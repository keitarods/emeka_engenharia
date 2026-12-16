/* Reprodução: npm run start -- --port 3100; node scripts/repositorio/generate-video.cjs
   FFMPEG pode indicar o codificador. Usa ffmpeg do PATH ou imageio_ffmpeg local. */
const {chromium}=require('@playwright/test');
const {spawn,execFileSync}=require('node:child_process');
const fs=require('node:fs');const path=require('node:path');
(async()=>{
 const base=process.env.REPOSITORY_BASE_URL||'http://127.0.0.1:3100';
 let ffmpeg=process.env.FFMPEG; if(!ffmpeg){try{ffmpeg=execFileSync('which',['ffmpeg'],{encoding:'utf8'}).trim()}catch{ffmpeg=execFileSync('python',['-c','import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()}}
 const out=path.resolve('public/repositorio/v1'),temp=path.resolve('/tmp/emeka-levante-video.mp4');
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
 try{const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,reducedMotion:'reduce'});await page.goto(base+'/repositorio/v1/levante.html');await page.waitForFunction(()=>window.EmekaSimulator);await page.evaluate(()=>window.EmekaSimulator.capture());
 const proc=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','png','-r','24','-i','pipe:0','-an','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit']});
 const done=new Promise((resolve,reject)=>{proc.on('error',reject);proc.on('exit',code=>code===0?resolve():reject(Error('FFmpeg exit '+code)))});
 for(let i=0;i<768;i++){if(i)await page.evaluate(()=>window.EmekaSimulator.frame());const png=await page.screenshot({type:'png'});if(i===0){fs.writeFileSync('/tmp/emeka-levante-cover.png',png)}if(!proc.stdin.write(png))await new Promise(resolve=>proc.stdin.once('drain',resolve));if(i%120===0)console.log(`Quadro ${i}/768`)}proc.stdin.end();await done;fs.copyFileSync(temp,path.join(out,'Levante_Amortecimento.mp4'));
 execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-i','/tmp/emeka-levante-cover.png','-c:v','libwebp','-quality','88',path.join(out,'Levante_Amortecimento.webp')]);
 console.log('Gerados: MP4 H.264, 1280×720, 24 fps, 32 s, sem áudio; capa WebP.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
