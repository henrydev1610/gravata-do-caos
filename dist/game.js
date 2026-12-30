import {SpeechPlayer} from './speech.js';
import {GameMusic} from './music.js';
import {TripSound} from './trip-sound.js';
import {CltSound} from './clt-sound.js';
import {endPresentation} from './end-presentation.js';
import {createFixedStepper,capturePose,interpolateGame} from './game-loop.js';
import {computeViewport,MOBILE_LANDSCAPE} from './mobile-viewport.js';
import {W,H,setViewport,FLOOR,PLAYER_X,createGame,update,jump,slide,protesterFrame,protesterFallFrame,protesterFallMotion,POWER_TYPES,formatLives} from './engine.js';
const $=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const wideQuery=window.matchMedia(MOBILE_LANDSCAPE);
function syncViewport(){
 const stage=$('stage'),size=stage.getBoundingClientRect(),{width,height}=computeViewport(size.width,size.height,wideQuery.matches);
 if(canvas.width===width&&canvas.height===height&&W===width&&H===height)return;
 setViewport(width,height);canvas.width=width;canvas.height=height;ctx.imageSmoothingEnabled=false;
}
if(typeof ResizeObserver==='function')new ResizeObserver(syncViewport).observe($('stage'));
window.addEventListener('resize',syncViewport);
if(wideQuery.addEventListener)wideQuery.addEventListener('change',syncViewport);
else wideQuery.addListener?.(syncViewport);

const concept=new Image();concept.src='assets/concept.png';const sprite=new Image();sprite.src='assets/player.png';const protester=new Image();protester.src='assets/protester.png';const protesterWalk=new Image();protesterWalk.src='assets/protester-walk.png';const protesterFall=new Image();protesterFall.src='assets/protester-fall.png';const playerMotion=new Image();playerMotion.src='assets/player-motion.png';const powerArt=new Image();powerArt.src='assets/powerups.png';const ctpsArt=new Image();ctpsArt.src='assets/ctps.png';
const kitArt=new Image();kitArt.src='assets/kit-chuca.png';
const KIT_CROP=[154,82,921,1120];
const CTPS_CROP=[263,61,724,1112];
const PROTESTER_FRAMES=[[168,16,316,583,157],[814,13,216,587,78],[169,674,296,577,144],[810,666,227,587,83]],PROTESTER_SCALE=190/587;
const FALL_FRAMES=[[100,5,365,389,140,377],[620,24,380,370,125,358],[84,398,403,343,121,332],[580,400,478,337,65,325],[94,770,390,303,61,245],[603,785,418,289,62,230],[48,1149,444,273,57,206],[560,1145,484,280,65,208]],FALL_SCALE=0.5;
const PLAYER_FRAMES=[[98,43,346,450,165],[616,50,291,414,150],[1086,43,366,449,176],[92,551,340,443,170],[605,549,275,367,142],[984,646,506,315,190]],PLAYER_SCALE=.365;
const POWER_FRAMES=[[77,20,551,660],[769,47,632,630],[1524,36,588,668]];
const speech=new SpeechPlayer();const music=new GameMusic();const tripSound=new TripSound();const cltSound=new CltSound();let effectsMaster=null;let speechEnabled=true,speechVolume=.5;let effectsKey='';let game=null,mode='menu',best=0,muted=false,last=performance.now(),audio=null;
try{best=Number(localStorage.getItem('gravata-best'))||0;muted=localStorage.getItem('gravata-muted')==='true';speechEnabled=localStorage.getItem('gravata-speech')!=='false';const sv=localStorage.getItem('gravata-speech-volume');if(sv!==null)speechVolume=Math.min(1,Math.max(0,Number(sv)||0))}catch{}
const clock=createFixedStepper();let prior=null,renderAlpha=0,hudElapsed=0,impact=0;const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
const pad=n=>String(Math.floor(n)).padStart(5,'0');const syncBest=()=>{$('best').textContent=$('menu-best').textContent=pad(best)};syncBest();
function syncSound(){speech.setMasterMuted(muted);music.setMuted(muted);if(muted){tripSound.stop();cltSound.stop()}if(effectsMaster)effectsMaster.gain.value=muted?0:1;const icon=$('audio-icon');icon.dataset.muted=String(muted);icon.setAttribute('aria-pressed',String(muted));icon.setAttribute('aria-label',muted?'Ativar todo o audio':'Silenciar todo o audio');icon.title=muted?'Ativar audio':'Silenciar audio';$('sound-state').textContent=muted?'OFF':'ON';$('mute').setAttribute('aria-label',muted?'Ativar efeitos sonoros':'Desativar efeitos sonoros')};syncSound();speech.setEnabled(speechEnabled);speech.setVolume(speechVolume);$('voice-volume').value=Math.round(speechVolume*100);function syncSpeech(){$('speech-state').textContent=speechEnabled?'ON':'OFF';$('speech-toggle').setAttribute('aria-label',speechEnabled?'Desativar falas':'Ativar falas')};syncSpeech();speech.load();$('speech-toggle').addEventListener('click',()=>{speechEnabled=!speechEnabled;speech.setEnabled(speechEnabled);syncSpeech();try{localStorage.setItem('gravata-speech',String(speechEnabled))}catch{}});$('voice-volume').addEventListener('input',e=>{speechVolume=Number(e.target.value)/100;speech.setVolume(speechVolume);try{localStorage.setItem('gravata-speech-volume',String(speechVolume))}catch{}});
function sound(type){if(muted)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(!effectsMaster){effectsMaster=audio.createGain();effectsMaster.gain.value=muted?0:1;effectsMaster.connect(audio.destination)}if(audio.state==='suspended')audio.resume().catch(()=>{});tripSound.prepare(audio);cltSound.prepare(audio);if(type==='ctps-over'){const current=game;cltSound.play(audio,effectsMaster,()=>!muted&&!orientationBlocked&&!document.hidden&&mode==='over'&&game===current,()=>sound('over'));return;}if(type==='trip'&&tripSound.play(audio,effectsMaster))return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;const f={jump:[260,460,.075],slide:[140,85,.07],tie:[520,920,.11],hit:[110,55,.18],over:[180,72,.30],splash:[220,70,.14],zone:[370,740,.15],power:[440,1040,.2],trip:[340,90,.16]}[type];if(!f)return;o.type=type==='hit'?'sawtooth':'square';o.frequency.setValueAtTime(f[0],t);o.frequency.exponentialRampToValueAtTime(f[1],t+f[2]);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.001,t+f[2]);o.connect(g).connect(effectsMaster);o.start(t);o.stop(t+f[2])}catch{}}
const toolsHome=document.querySelector('.top'),gameTools=document.querySelector('.top .tools');
let ownsFullscreen=false,fullscreenPending=false;
function currentFullscreen(){return document.fullscreenElement||document.webkitFullscreenElement}
function exitGameFullscreen(){
 if(!ownsFullscreen)return;
 ownsFullscreen=false;
 const exit=document.exitFullscreen||document.webkitExitFullscreen;
 if(currentFullscreen()&&exit){try{Promise.resolve(exit.call(document)).catch(()=>{})}catch{}}
}
function enterGameFullscreen(){
 const target=document.documentElement;
 const request=target.requestFullscreen||target.webkitRequestFullscreen;
 if(!request||currentFullscreen()||fullscreenPending)return;
 fullscreenPending=true;
 try{
  Promise.resolve(request.call(target)).then(()=>{
   if(currentFullscreen()===target)ownsFullscreen=true;
   if(mode==='menu')exitGameFullscreen();
  }).catch(()=>{}).finally(()=>{fullscreenPending=false});
 }catch{fullscreenPending=false}
}
function onGameFullscreenChange(){
 if(currentFullscreen()===document.documentElement&&fullscreenPending){ownsFullscreen=true;return}
 if(!currentFullscreen()&&ownsFullscreen){
  ownsFullscreen=false;if(mode==='running')pause();
 }
}
document.addEventListener('fullscreenchange',onGameFullscreenChange);
document.addEventListener('webkitfullscreenchange',onGameFullscreenChange);
const portraitQuery=window.matchMedia('(orientation: portrait) and (max-width: 1024px), (orientation: portrait) and (pointer: coarse)');
let orientationBlocked=false;
function syncOrientation(){music.setBlocked(portraitQuery.matches);if(portraitQuery.matches)cltSound.stop();
 const blocked=portraitQuery.matches,changed=blocked!==orientationBlocked;
 orientationBlocked=blocked;
 if(blocked&&mode==='running')setMode('paused');
 document.body.classList.toggle('orientation-blocked',blocked);
 $('rotate-overlay').hidden=!blocked;
 document.querySelector('.shell').inert=blocked;
 $('end-screen').inert=blocked;
 $('rotate-status').textContent=mode==='paused'?'Partida pausada. Gire e toque em continuar.':'Aguardando modo paisagem';
 if(changed&&blocked)$('rotate-overlay').focus?.({preventScroll:true});
 if(changed&&!blocked){
  const target=mode==='paused'?'resume':mode==='over'?'restart':mode==='menu'?'start':null;
  if(target)$(target).focus?.({preventScroll:true});
 }
}
if(portraitQuery.addEventListener)portraitQuery.addEventListener('change',syncOrientation);
else portraitQuery.addListener?.(syncOrientation);
window.addEventListener('orientationchange',syncOrientation);
function syncImmersive(m){
 document.body.classList.toggle('immersive',m!=='menu');
 $('pause-immersive').hidden=m!=='running';$('audio-icon').hidden=m!=='running'&&m!=='menu';
 if(m==='paused')$('pause-options').appendChild(gameTools);
 else toolsHome.appendChild(gameTools);
 if(m==='menu')exitGameFullscreen();
}
$('pause-immersive').addEventListener('click',pause);
function setMode(m){if(m!==mode)cltSound.stop();if(m!=='running')tripSound.stop();syncImmersive(m);if(m!==mode){clock.reset();prior=null;renderAlpha=0;hudElapsed=0;}if(m==='paused')speech.pause();else if(m==='running'&&mode==='paused')speech.resume();else if(m==='menu'||m==='over')speech.stop();mode=m;music.setMode(m);$('start-screen').hidden=m!=='menu';$('pause-screen').hidden=m!=='paused';$('end-screen').hidden=m!=='over';$('hud').hidden=m==='menu'||m==='over';$('pause').disabled=m==='menu'||m==='over';$('pause').textContent=m==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',m==='paused'?'Retomar jogo':'Pausar jogo');if(m!=='running'){$('toast').hidden=true;$('effect-bar').hidden=true;effectsKey=''}}
function start(){if(orientationBlocked)return;music.unlock();game=createGame();clock.reset();prior=null;impact=0;setMode('running');last=performance.now();syncHUD();speech.start();sound('tie');enterGameFullscreen()}
function pause(){if(orientationBlocked)return;if(mode==='running')setMode('paused');else if(mode==='paused'){setMode('running');last=performance.now();enterGameFullscreen()}}
function end(){
 if(mode==='over')return;
 const isRecord=game.score>best;
 if(isRecord){best=game.score;try{localStorage.setItem('gravata-best',String(best))}catch{}}
 const panel=endPresentation(game.overReason,isRecord);
 $('game-over-title').textContent=panel.title;
 $('end-message').textContent=panel.message;
 $('restart').textContent=panel.primary;
 $('home').hidden=panel.homeHidden;
 $('home').style.display=panel.homeHidden?'none':'';
 syncBest();$('final-score').textContent=game.score;$('final-ties').textContent=game.ties;$('final-best').textContent=best;
 setMode('over');if(game.overReason==='ctps')sound('ctps-over');$('restart').focus?.({preventScroll:true});
}
function restartOrHome(){if(game?.overReason==='ctps'&&mode==='over')setMode('menu');else start()}
function syncHUD(){$('zone-label').textContent='PLENÁRIO · NÍVEL '+game.level;$('score').textContent=pad(game.score);$('ties').textContent=String(game.ties).padStart(2,'0');$('hearts').textContent=formatLives(game.lives);$('hearts').setAttribute('aria-label',game.lives+' vidas');$('toast').hidden=game.noticeTime<=0;$('toast').textContent=game.notice;const effects=[];if(game.coffee>0)effects.push(['TURBO '+Math.ceil(game.coffee)+'s','protected']);if(game.slow>0)effects.push(['TEMPO EXTRA '+Math.ceil(game.slow)+'s','']);if(game.shield)effects.push(['ESCUDO ATIVO','protected']);if(game.wet>0)effects.push(['ENCHARCADO','']);const key=JSON.stringify(effects);if(effectsKey!==key){effectsKey=key;$('effect-bar').replaceChildren(...effects.map(([t,c])=>{const e=document.createElement('span');e.textContent=t;e.className=c;return e}))}$('effect-bar').hidden=effects.length===0}
function act(a){if(orientationBlocked)return;if(mode==='menu'){start();return}if(mode==='over'){restartOrHome();return}if(mode!=='running')return;a==='jump'?jump(game):slide(game)}
function toggleMaster(){
 muted=!muted;try{localStorage.setItem('gravata-muted',String(muted))}catch{}
 syncSound();if(!muted){music.unlock();sound('tie')}
}
$('audio-icon').addEventListener('click',toggleMaster);
document.addEventListener('pointerdown',event=>{if(!event.target.closest?.('#audio-icon'))music.unlock()},{capture:true,passive:true});
document.addEventListener('keydown',()=>music.unlock(),{capture:true});
document.addEventListener('visibilitychange',()=>{music.setVisible(!document.hidden);if(document.hidden)cltSound.stop()});music.setVisible(!document.hidden);
for(const [id,fn] of [['start',start],['restart',restartOrHome],['pause',pause],['resume',pause],['quit',()=>setMode('menu')],['home',()=>setMode('menu')],['mute',toggleMaster]])$(id).addEventListener('click',fn);
for(const action of ['jump','slide']){const button=$(action);button.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();act(action)}});button.addEventListener('click',e=>{if(e.detail===0)act(action)})}
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','Escape','KeyW','KeyS'].includes(e.code)){if(e.target instanceof HTMLButtonElement&&e.code==='Space'&&mode!=='running')return;e.preventDefault();if(e.repeat)return;if(e.code==='Escape')pause();else if(e.code==='ArrowDown'||e.code==='KeyS')act('slide');else act('jump')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='running')setMode('paused')});
window.addEventListener('blur',()=>{if(mode==='running')setMode('paused')});
let touch=null;canvas.addEventListener('pointerdown',e=>{if(mode==='running'){touch={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId)}});canvas.addEventListener('pointerup',e=>{if(touch&&mode==='running'){act(e.clientY-touch.y>24?'slide':'jump');touch=null}});canvas.addEventListener('pointercancel',()=>{touch=null});canvas.style.touchAction='none';
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill()}
function scene(){
 rect(0,0,W,H,'#192b47');
 if(concept.complete&&concept.naturalWidth){const sx=Math.round(concept.naturalWidth*.347),sw=concept.naturalWidth-sx,sh=sw*(FLOOR+8)/W,sy=Math.min(concept.naturalHeight-sh,concept.naturalHeight*.105);ctx.drawImage(concept,sx,sy,sw,sh,0,0,W,FLOOR+8)}
 const shade=ctx.createLinearGradient(0,0,0,FLOOR);shade.addColorStop(0,'#0b142433');shade.addColorStop(.78,'#0d172b0a');shade.addColorStop(1,'#101b2e99');ctx.fillStyle=shade;ctx.fillRect(0,0,W,FLOOR);
 rect(0,FLOOR,W,H-FLOOR,'#233d65');rect(0,FLOOR,W,8,'#cda35b');rect(0,FLOOR+8,W,5,'#785631');rect(0,FLOOR+13,W,6,'#142641');let offset=game?game.distance*20%96:0;for(let i=-1;i<15;i++){const x=i*96-offset;rect(x,FLOOR+31,58,3,'#304b76');rect(x+40,FLOOR+77,40,3,'#304b76');rect(x+15,FLOOR+108,69,3,'#2b456c')}rect(0,H-9,W,9,'#101b30');
}
function drawTie(x,y,t){let yy=y+Math.sin(t*5+x*.03)*4;ctx.shadowColor='#f8c650';ctx.shadowBlur=14;poly([[x+5,yy],[x+29,yy],[x+33,yy+11],[x+17,yy+18],[x+2,yy+11]],'#f8c650');poly([[x+12,yy+21],[x+22,yy+21],[x+31,yy+42],[x+17,yy+52],[x+4,yy+42]],'#f8c650');ctx.shadowBlur=0;poly([[x+17,yy+24],[x+22,yy+24],[x+30,yy+41],[x+17,yy+49]],'#c58b36');rect(x+9,yy+4,7,4,'#ffeaaa')}
function drawPower(o){const i=POWER_TYPES.indexOf(o.type),yy=o.y+Math.sin(o.age*5)*5;ctx.save();ctx.shadowColor=['#ffb265','#65e0d2','#f8c650'][i];ctx.shadowBlur=16;ctx.strokeStyle=ctx.shadowColor;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(o.x-4,yy-4,56,56,7);ctx.stroke();ctx.shadowBlur=0;rect(o.x-2,yy-2,52,52,'#152540cc');if(powerArt.complete&&powerArt.naturalWidth){const [sx,sy,sw,sh]=POWER_FRAMES[i],scale=44/Math.max(sw,sh),dw=sw*scale,dh=sh*scale;ctx.drawImage(powerArt,sx,sy,sw,sh,o.x+(48-dw)/2,yy+(48-dh)/2,dw,dh)}else{ctx.font='29px sans-serif';ctx.textAlign='center';ctx.fillText(['☕','☂','📜'][i],o.x+24,yy+34)}ctx.font='bold 12px monospace';ctx.fillStyle='#fff0bd';ctx.textAlign='center';ctx.fillText(['CAFEZINHO','GUARDA-CHUVA','PEDIDO DE VISTA'][i],o.x+24,yy-11);ctx.restore()}
function drawKit(o){
 const yy=o.y+Math.sin(o.age*5)*5,center=o.x+o.w/2;
 ctx.save();ctx.shadowColor='#d19bff';ctx.shadowBlur=16;ctx.strokeStyle='#d19bff';ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(o.x-4,yy-4,o.w+8,o.h+8,8);ctx.stroke();ctx.shadowBlur=0;
 rect(o.x-2,yy-2,o.w+4,o.h+4,'#242044dd');
 if(kitArt.complete&&kitArt.naturalWidth){
  const [sx,sy,sw,sh]=KIT_CROP,scale=50/Math.max(sw,sh),dw=sw*scale,dh=sh*scale;
  ctx.drawImage(kitArt,sx,sy,sw,sh,Math.round(center-dw/2),Math.round(yy+(o.h-dh)/2),Math.round(dw),Math.round(dh));
 }else{
  rect(center-8,yy+21,18,26,'#a85bd5');rect(center-4,yy+8,7,15,'#eee4f7');rect(center-12,yy+27,26,14,'#a85bd5');
 }
 ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.fillStyle='#f2d9ff';ctx.fillText('KIT CHUCA +100',center,yy-12);ctx.restore();
}
function drawObstacle(o){let{x,y,w,h,type}=o;ctx.save();
 if(type==='flood'){
 poly([[x,y+12],[x+18,y+4],[x+w-22,y+2],[x+w,y+12],[x+w-4,y+h],[x+9,y+h]],'#142d45');
 poly([[x+5,y+14],[x+24,y+9],[x+w-24,y+6],[x+w-5,y+15],[x+w-15,y+h-3],[x+12,y+h-3]],'#4a8ca9');
 rect(x+18,y+16,w-35,4,'#86c0d3');rect(x+46,y+24,51,3,'#a3d4df');rect(x+w-75,y+24,52,3,'#345f7e');
 for(let i=0;i<4;i++){const r=(game.time*18+i*9)%22;ctx.strokeStyle='#b6dfe78a';ctx.beginPath();ctx.ellipse(x+26+i*50,y+19,r,Math.max(1,r/5),0,0,Math.PI*2);ctx.stroke()}
 ctx.fillStyle='#c9eaf4';ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillText('ALAGAMENTO',x+w/2,y-7);
 }else if(type==='protester'){if(o.knocked&&protesterFall.complete&&protesterFall.naturalWidth){
 const age=o.fallAge*1.45,frame=protesterFallFrame(age),m=protesterFallMotion(age);
 const [sx,sy,sw,sh,anchor,baseline]=FALL_FRAMES[frame],scale=FALL_SCALE;
 const base=x+w/2+m.x;
 ctx.globalAlpha=.26;ctx.fillStyle='#101b30';ctx.beginPath();
 ctx.ellipse(base+Math.min(1,age/.62)*42,FLOOR+1,25+Math.min(1,age/.62)*36,6,0,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=1;
 ctx.translate(Math.round(base),Math.round(FLOOR-m.lift));ctx.rotate(m.angle);ctx.scale(1+(1-m.squash)*.4,m.squash);
 ctx.drawImage(protesterFall,sx,sy,sw,sh,Math.round(-anchor*scale),Math.round(-baseline*scale),Math.round(sw*scale),Math.round(sh*scale));
 ctx.restore();return;
 }
 if(o.knocked){const t=Math.min(1,o.fallAge/.28),a=1-(1-t)**2;ctx.translate(x+w/2,FLOOR);ctx.rotate(a*Math.PI/2);ctx.translate(-x-w/2,-FLOOR);}
 if(protesterWalk.complete&&protesterWalk.naturalWidth){const frames=PROTESTER_FRAMES;const [sx,sy,sw,sh,anchor]=frames[protesterFrame(o.age||0)];const scale=PROTESTER_SCALE;const dw=sw*scale,dh=sh*scale;ctx.globalAlpha=.35;ctx.fillStyle='#101b30';ctx.beginPath();ctx.ellipse(x+w/2,FLOOR+1,34,6,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.drawImage(protesterWalk,sx,sy,sw,sh,Math.round(x+w/2-anchor*scale),Math.round(FLOOR-dh),Math.round(dw),Math.round(dh))}
 else if(protester.complete&&protester.naturalWidth){const dw=502/1386*190;ctx.drawImage(protester,298,8,502,1386,x+w/2-dw/2,FLOOR-190,dw,190)}
 else{rect(x+21,y+24,34,47,'#bd2934');rect(x+28,y+4,20,22,'#d4a083');rect(x+22,y+70,12,38,'#26354c');rect(x+43,y+70,12,38,'#26354c');rect(x+61,y-35,4,125,'#ba936f');rect(x+65,y-35,45,30,'#d6353b')}
 }else if(type==='ctps'){
 const elevated=y+h<FLOOR-1;
 ctx.globalAlpha=elevated?.18:.30;ctx.fillStyle='#09162a';ctx.beginPath();ctx.ellipse(x+w/2,FLOOR+2,elevated?w*.58:w*.46,elevated?4:5,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillStyle='#ffe19a';ctx.fillText(elevated?'DESLIZE':'PULE',x+w/2,y-9);
 if(ctpsArt.complete&&ctpsArt.naturalWidth){
  const [sx,sy,sw,sh]=CTPS_CROP,scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
  ctx.drawImage(ctpsArt,sx,sy,sw,sh,Math.round(x+(w-dw)/2),Math.round(y+h-dh),Math.round(dw),Math.round(dh));
 }else{
  rect(x,y,w,h,'#10264d');rect(x+3,y+3,w-6,h-6,'#224eae');
  rect(x+6,y+7,w-12,3,'#5682d0');rect(x+10,y+25,w-20,14,'#e2e5ec');
  ctx.fillStyle='#fff';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('CTPS',x+w/2,y+58);
 }
 }else if(type==='chair'){rect(x+8,y+4,w-22,h-20,'#0b1831');rect(x+12,y+8,w-32,h-30,'#244976');rect(x+16,y+12,w-41,7,'#426b9a');rect(x+5,y+h-24,w-5,12,'#142b4d');rect(x+12,y+h-12,7,12,'#9ba4ae');rect(x+w-15,y+h-12,7,12,'#9ba4ae');rect(x+w-15,y+28,8,20,'#8999ad')}else if(type==='papers'){rect(x+2,y+8,w-3,h-8,'#67522d');rect(x+5,y+10,w-9,h-14,'#bd9a5f');for(let i=0;i<5;i++){rect(x+(i%2)*6,y+i*9,w-10,7,i%2?'#ced7df':'#f3eaD8');rect(x+10,y+i*9+3,w-32,2,'#748293')}rect(x+w-20,y-3,10,9,'#b95045')}else{rect(x,y,w,h,'#8b2b38');rect(x+4,y+4,w-8,h-8,'#bc4b50');rect(x+7,y+10,w-14,4,'#f0bc7f');ctx.font='bold 14px monospace';ctx.fillStyle='#fff2da';ctx.textAlign='center';ctx.fillText('VOTAÇÃO',x+w/2,y+34);rect(x+3,y+h,5,12,'#d5b26f');rect(x+w-8,y+h,5,12,'#d5b26f')}ctx.restore()}
function player(){const p=game.player;const sliding=p.slide>0;const jumping=p.y>1;const frame=jumping?3:1+Math.floor(game.time*10)%2;const height=sliding?87:170;let y=FLOOR-p.y-height;
 ctx.save();if(p.invincible>0)ctx.globalAlpha=reducedMotion?.72:.66+.24*Math.sin(game.time*19);if(playerMotion.complete&&playerMotion.naturalWidth){const idx=sliding?5:jumping?4:Math.floor(game.runPhase)%4;const [sx,sy,sw,sh,anchor]=PLAYER_FRAMES[idx];const scale=sliding?.27:PLAYER_SCALE;const dw=sw*scale,dh=sh*scale;ctx.drawImage(playerMotion,sx,sy,sw,sh,Math.round(PLAYER_X+49-anchor*scale),Math.round(FLOOR-p.y-dh),Math.round(dw),Math.round(dh))}
 else if(sprite.complete&&sprite.naturalWidth){const frames=[[209,14,201,602],[735,62,361,492],[130,690,400,533],[784,642,309,419]];const [sx,sy,sw,sh]=frames[sliding?3:frame];const scale=sliding?.22:.31;const dw=sw*scale,dh=sh*scale;if(sliding){ctx.translate(PLAYER_X+50,FLOOR-29);ctx.rotate(Math.PI/2.7);ctx.drawImage(sprite,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh)}else{ctx.drawImage(sprite,sx,sy,sw,sh,PLAYER_X+49-dw/2,FLOOR-p.y-dh,dw,dh)}}else if(concept.complete&&concept.naturalWidth){const sx=concept.naturalWidth*.21,sw=concept.naturalWidth*.13;ctx.drawImage(concept,sx,0,sw,concept.naturalHeight,PLAYER_X,y,sliding?128:52,height)}ctx.restore();}
function particles(){if(!game)return;const x=PLAYER_X+44,y=FLOOR;ctx.globalAlpha=.28;ctx.fillStyle='#09162a';ctx.beginPath();ctx.ellipse(x,y+2,45,8,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;if(game.wet>0){for(let i=0;i<12;i++){const age=(game.time*3+i*.17)%1;const px=x-20-age*(45+i*4),py=y-4-Math.sin(age*Math.PI)*(20+i*2);rect(px,py,4+(i%3),3+(i%2),'#92d5e6')}}}
function slideTrail(){
 if(reducedMotion||game.player.slide<=0)return;
 ctx.save();
 for(let i=0;i<9;i++){
  const a=(game.time*5+i/9)%1;
  const x=PLAYER_X+15-a*(50+i*3),y=FLOOR-4-Math.sin(a*Math.PI)*(5+i%4*2);
  ctx.globalAlpha=(1-a)*.45;rect(x,y,4+i%3*2,3,'#d9c39b');
 }
 ctx.restore();
}
function hitFeedback(){
 if(impact<=0||reducedMotion)return;
 ctx.save();ctx.globalAlpha=Math.min(.25,impact*.20);ctx.strokeStyle='#ff7066';ctx.lineWidth=16;ctx.strokeRect(0,0,W,H);ctx.restore();
}
function frame(now){
 const dt=Math.max(0,Math.min(.10,(now-last)/1000));last=now;
 if(mode==='running'){
  let changed=false;
  renderAlpha=clock.advance(dt,step=>{
   prior=capturePose(game);update(game,step);speech.tick(step);music.tick(step,!!speech.current&&speech.canPlay());
   impact=Math.max(0,impact-step*4.5);
   for(const event of game.events){if(event!=='over'||game.overReason!=='ctps')sound(event);changed=true;if(event==='hit')impact=1;}
   game.events.length=0;hudElapsed+=step;
   if(game.mode==='over'){end();return false}
   return true;
  });
  if(mode==='running'&&(changed||hudElapsed>=.05)){syncHUD();hudElapsed=0;}
 }
 if(mode!=='menu'&&game){
 const live=game;
 if(mode==='running'&&prior)game=interpolateGame(live,prior,renderAlpha);
 try{scene();particles();slideTrail();for(const o of game.objects){o.type==='tie'?drawTie(o.x,o.y,game.time):o.type==='kitChuca'?drawKit(o):POWER_TYPES.includes(o.type)?drawPower(o):drawObstacle(o)}if(game.shield||game.coffee>0){ctx.strokeStyle=game.coffee>0?'#f8c65088':'#83e6d4aa';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(PLAYER_X+50,FLOOR-game.player.y-75,75,90,0,0,Math.PI*2);ctx.stroke()}player();hitFeedback();if(game.time<4&&mode==='running'){ctx.font='bold 21px monospace';ctx.textAlign='center';ctx.fillStyle='#ffdc83';ctx.fillText('PULE AS ENCHENTES · DESVIE DOS MANIFESTANTES',W/2,Math.min(H-15,FLOOR+75))}}finally{game=live}}requestAnimationFrame(frame)}
setMode('menu');syncOrientation();syncViewport();requestAnimationFrame(frame);
