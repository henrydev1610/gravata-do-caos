export let W=1280,H=720;
export const FLOOR=580,PLAYER_X=220;
export function setViewport(w=1280,h=720){
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<900||h<620||h>720)throw Error('Viewport invalido');
 W=Math.round(w);H=Math.round(h);
}
export const PROTESTER_WALK_SPEED=38,PROTESTER_FPS=8;
export const protesterFrame=age=>Math.floor(Math.max(0,age)*PROTESTER_FPS)%4;
export const PROTESTER_FALL_TIMES=[0,.06,.13,.21,.30,.39,.50,.62];
export function protesterFallFrame(age){let frame=0;while(frame<7&&age>=PROTESTER_FALL_TIMES[frame+1])frame++;return frame}
export function protesterFallMotion(age){
 const t=Math.max(0,age),u=Math.min(1,t/.62);
 const recoil=18*(1-(1-u)**3);
 const arc=t<.39?8*Math.sin(Math.PI*t/.39):0;
 const bounce=t>=.39?8*Math.sin(Math.PI*Math.min(1,(t-.39)/.18))*(1-Math.min(1,(t-.39)/.18)):0;
 const impact=Math.max(0,1-Math.abs(t-.45)/.08);
 return {x:recoil,lift:arc+bounce,squash:1-.08*impact,angle:(1-u)*.05*Math.sin(Math.PI*u*2)};
}
export const KIT_POINTS=100;
export function formatLives(lives){return lives>5?'♥ × '+lives:'♥ '.repeat(Math.max(0,lives))+'♡ '.repeat(Math.max(0,3-lives))}
export const POWER_TYPES=['coffee','umbrella','view'];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createGame(random=Math.random){
 return {random,mode:'running',time:0,distance:0,runPhase:0,score:0,ties:0,kitChuca:0,tieCount:0,overReason:null,knockdowns:0,landingPenalty:0,lives:3,speed:420,zone:'plenary',level:1,spawnCount:0,ctpsCount:0,ctpsReadyAt:0,powerCount:0,wet:0,coffee:0,slow:0,shield:false,objects:[],spawn:0.75,tieSpawn:.45,powerSpawn:3.1,player:{y:0,vy:0,doubleJumpUsed:false,slide:0,invincible:0,slideCooldown:0,buffer:null,bufferTime:0},notice:'',noticeTime:0,events:[]};
}
const INPUT_BUFFER=.14;
function bufferAction(p,action){p.buffer=action;p.bufferTime=INPUT_BUFFER;return false}
function clearInput(p){p.buffer=null;p.bufferTime=0}
function startJump(g){clearInput(g.player);g.player.doubleJumpUsed=false;g.player.vy=895;g.events.push('jump');return true}
function startSlide(g){clearInput(g.player);g.player.slide=.65;g.player.slideCooldown=.75;g.events.push('slide');return true}
const grounded=p=>p.y<=.5&&p.vy<=0;
const nearLanding=p=>p.vy<0&&p.y<=Math.max(35,-p.vy*INPUT_BUFFER+15);
export function jump(g){
 const p=g.player;if(g.mode!=='running')return false;
 if(grounded(p)&&p.slide<=0)return startJump(g);
 if(nearLanding(p)||(grounded(p)&&p.slide>0&&p.slide<=INPUT_BUFFER))return bufferAction(p,'jump');
 if((p.y>0||p.vy>0)&&p.slide<=0&&!p.doubleJumpUsed){
  clearInput(p);p.doubleJumpUsed=true;p.vy=Math.min(1150,Math.max(760,p.vy+360));g.events.push('jump');return true;
 }
 return false;
}
export function slide(g){
 const p=g.player;if(g.mode!=='running')return false;
 if(grounded(p)&&p.slide<=0&&p.slideCooldown<=0)return startSlide(g);
 if((nearLanding(p)&&p.slideCooldown<=INPUT_BUFFER)||(grounded(p)&&p.slideCooldown>0&&p.slideCooldown<=INPUT_BUFFER))return bufferAction(p,'slide');
 return false;
}
function consumeInput(g){
 const p=g.player;if(!p.buffer||g.mode!=='running')return;
 if(p.bufferTime<=0){clearInput(p);return}
 if(!grounded(p)||p.slide>0)return;
 if(p.buffer==='jump')startJump(g);
 else if(p.buffer==='slide'&&p.slideCooldown<=0)startSlide(g);
}
export function overlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
export function body(g){const p=g.player,h=p.slide>0?62:135;return{x:PLAYER_X+17,y:FLOOR-p.y-h,w:65,h}}
export function addObstacle(g,type,x=W+70,high=false){const data={ctps:{w:61,h:94,y:high?FLOOR-194:FLOOR-94},chair:{w:78,h:83,y:FLOOR-83},papers:{w:64,h:60,y:FLOOR-60},banner:{w:95,h:56,y:FLOOR-150},flood:{w:210,h:32,y:FLOOR-32},protester:{w:52,h:124,y:FLOOR-124}}[type];g.objects.push({type,x,...data,hit:false,age:0})}
export function addTie(g,x=W+100,y=FLOOR-142){g.objects.push({type:'tie',x,y,w:35,h:50,hit:false,age:0})}
export function addPower(g,type,x=W+100,y=FLOOR-135){if(!POWER_TYPES.includes(type))throw new Error('Invalid power-up');g.objects.push({type,x,y,w:48,h:48,hit:false,age:0})}
export function addKit(g,x=W+120,y=FLOOR-128){g.objects.push({type:'kitChuca',x,y,w:56,h:56,hit:false,age:0})}
const isPickup=o=>o.type==='tie'||o.type==='kitChuca'||POWER_TYPES.includes(o.type);
const notify=(g,msg,time=1.7)=>{g.notice=msg;g.noticeTime=time};
function collect(g,o){
 if(o.type==='kitChuca'){
  g.kitChuca++;
  if(g.kitChuca%5===0){g.lives++;g.events.push('power');notify(g,'KIT CHUCA! +'+KIT_POINTS+' · +1 VIDA',2.2)}
  else {g.events.push('tie');notify(g,'KIT CHUCA! +'+KIT_POINTS,1.8)}
  return;
 }
 if(o.type==='tie'){g.ties++;g.events.push('tie');if(g.ties%5===0)notify(g,g.ties%10===0?'PEDIDO DE VISTA!':'GRAVATA APROVADA!',1.5);return}
 g.events.push('power');
 if(o.type==='coffee'){g.coffee=4;g.wet=0;notify(g,'CAFEZINHO! TURBO PROTEGIDO',2)}
 if(o.type==='umbrella'){g.shield=true;notify(g,'GUARDA-CHUVA! ESCUDO ATIVO',2)}
 if(o.type==='view'){g.slow=4;notify(g,'PEDIDO DE VISTA! TEMPO EXTRA',2)}
}
function hit(g,o){
 if(o.type==='ctps'){g.lives=0;g.overReason='ctps';g.mode='over';g.events.push('over');notify(g,'CARTEIRA DE TRABALHO!',1.6);return}
 const p=g.player;if(p.invincible>0)return;
 if(g.coffee>0){notify(g,'CAFEZINHO SALVOU!',1.1);return}
 if(g.shield){g.shield=false;p.invincible=.85;g.events.push('power');notify(g,'ESCUDO PROTEGEU!',1.4);return}
 g.lives--;p.invincible=1.5;g.events.push('hit');
 if(o.type==='flood'){g.wet=1.25;g.events.push('splash');notify(g,'SAPATO ENCHARCADO!',1.6)}
 else if(o.type==='protester')notify(g,'MANIFESTAÇÃO NO CAMINHO!',1.6)
 else notify(g,['A BUROCRACIA ATACOU!','QUESTÃO DE ORDEM!','A SESSÃO FOI INTERROMPIDA!'][Math.floor(g.random()*3)],1.6);
 if(g.lives<=0){g.overReason='lives';g.mode='over';g.events.push('over')}
}
export function update(g,dt){
 if(g.mode!=='running')return;
 dt=clamp(dt,0,.04);g.time+=dt;
 for(const k of ['wet','coffee','slow'])g[k]=Math.max(0,g[k]-dt);
 const level=g.time>=90?3:g.time>=45?2:1;
 if(level>g.level){g.level=level;notify(g,level===2?'NÍVEL 2 · DEBATE ACALORADO!':'NÍVEL 3 · CAOS TOTAL!',2.3);g.events.push('zone')}
 const boost=g.coffee>0?1.2:1,slow=g.slow>0?.70:1,wet=g.wet>0?.66:1;
 g.speed=Math.min(700,420+g.time*3.1)*boost*slow*wet;g.distance+=g.speed*dt/20;g.runPhase+=Math.min(18,8+g.speed/90)*dt;
 const p=g.player,previousFoot=FLOOR-p.y;p.slide=Math.max(0,p.slide-dt);p.invincible=Math.max(0,p.invincible-dt);p.slideCooldown=Math.max(0,p.slideCooldown-dt);p.bufferTime=Math.max(0,p.bufferTime-dt);
 if(p.y>0||p.vy>0){p.y+=p.vy*dt;p.vy-=1850*dt;if(p.y<=0){p.y=0;p.vy=0;p.doubleJumpUsed=false;}}
 g.spawn-=dt;g.tieSpawn-=dt;g.powerSpawn-=dt;
 if(g.spawn<=0){
  const intro=['flood','protester','papers','protester','ctps'];
  const types=['flood','protester','protester','papers','chair',...(g.time>15?['banner']:[])];
  if(g.time>=g.ctpsReadyAt)types.push('ctps');
  const type=g.spawnCount<intro.length?intro[g.spawnCount]:types[Math.floor(g.random()*types.length)];
  g.spawnCount++;
  if(type==='ctps'){
   addObstacle(g,type,W+70,g.ctpsCount%2===1);g.ctpsCount++;
   g.ctpsReadyAt=g.time+[14,11,8][g.level-1];
  }else addObstacle(g,type);
  const base=[1.80,1.55,1.35][g.level-1];
  g.spawn=base+g.random()*.40+(type==='flood'?.45:0);
 }
 if(g.tieSpawn<=0){const raised=g.random()>.55,y=raised?FLOOR-250:FLOOR-128;g.tieCount++;if(g.tieCount%4===0)addKit(g,W+120,y);else addTie(g,W+120,y);g.tieSpawn=.8+g.random()*.6;}
 if(g.powerSpawn<=0){const type=g.powerCount===0?'umbrella':POWER_TYPES[Math.floor(g.random()*POWER_TYPES.length)];g.powerCount++;addPower(g,type,W+160,FLOOR-138);g.powerSpawn=6.5+g.random()*2.5}
 const b=body(g);
 for(const o of g.objects){o.age=(o.age||0)+dt;if(o.knocked)o.fallAge+=dt;o.x-=(g.speed+(o.type==='protester'&&!o.knocked?PROTESTER_WALK_SPEED:0))*dt;}
 // Resolve pickups first so a protection item collected at the same instant is fair.
 for(const o of g.objects){if(!o.hit&&isPickup(o)&&overlaps(b,o)){o.hit=true;collect(g,o)}}
 for(const o of g.objects){if(!o.hit&&!isPickup(o)&&overlaps(b,o)){o.hit=true;if(o.type==='protester'&&p.slide>0){o.knocked=true;o.fallAge=0;g.knockdowns++;g.events.push('trip');notify(g,'RASTEIRA! +1',1.4);continue}

    if (
        o.type === 'protester' &&
        p.vy < 0 &&
        previousFoot <= o.y + .01
    ) {
        o.knocked = true;
        o.fallAge = 0;

        const available = Math.max(
            0,
            g.ties*100+g.kitChuca*KIT_POINTS+g.knockdowns-g.landingPenalty
        );

        const penalty = Math.min(50, available);
        g.landingPenalty += penalty;

        hit(g,o);

        notify(
            g,
            'PULO ERRADO!' + (penalty ? ' -' + penalty : ''),
            1.7
        );

        if (g.mode === 'over') break;

        continue;
    }

    hit(g,o);if(g.mode==='over')break}}
 g.objects=g.objects.filter(o=>(!isPickup(o)||!o.hit)&&(o.x+(o.knocked?Math.max(250,o.w):o.w)>-40||(o.knocked&&o.fallAge<.80)));
 consumeInput(g);
 g.score=Math.max(0,g.ties*100+g.kitChuca*KIT_POINTS+g.knockdowns-g.landingPenalty);g.noticeTime=Math.max(0,g.noticeTime-dt);
}
