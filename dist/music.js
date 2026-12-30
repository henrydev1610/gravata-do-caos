export class GameMusic {
 constructor({createAudio=src=>new Audio(src)}={}){
  this.menu=createAudio('assets/audio/music/menu.mp3');
  this.game=createAudio('assets/audio/music/game.mp3');
  this.tracks=[this.menu,this.game];this.mode='menu';this.unlocked=false;
  this.muted=false;this.visible=true;this.blocked=false;this.duck=1;
  for(const a of this.tracks){a.loop=true;a.preload='auto'}
  this.setLevels();
 }
 setLevels(){try{this.menu.volume=.72;this.game.volume=.54*this.duck}catch{}}
 activeTrack(){return this.mode==='menu'?this.menu:this.mode==='running'?this.game:null}
 sync(){
  const active=this.unlocked&&!this.muted&&this.visible&&!this.blocked?this.activeTrack():null;
  for(const a of this.tracks){
   if(a!==active){a.pause();continue}
   if(a.paused!==false){try{Promise.resolve(a.play()).catch(()=>{})}catch{}}
  }
 }
 unlock(){this.unlocked=true;this.sync()}
 setMode(mode){
  const old=this.mode;this.mode=mode;
  if(mode==='running'&&old!=='running'&&old!=='paused'){try{this.game.currentTime=0}catch{}this.duck=1;this.setLevels()}
  if(mode==='menu'&&old!=='menu'){try{this.menu.currentTime=0}catch{}}
  this.sync();
 }
 setMuted(value){this.muted=!!value;this.sync()}
 setVisible(value){this.visible=!!value;this.sync()}
 setBlocked(value){this.blocked=!!value;this.sync()}
 tick(dt,speaking){
  const target=speaking?.42:1;
  const next=target+(this.duck-target)*Math.exp(-Math.max(0,dt)*9);
  if(Math.abs(next-this.duck)>.00001){this.duck=next;this.setLevels()}
 }
}
