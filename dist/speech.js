export class SpeechPlayer {
 constructor({audio=new Audio(),random=Math.random}={}) {
  this.audio=audio;this.random=random;this.clips=[];this.queue=[];this.current=null;this.active=false;this.paused=false;this.enabled=true;this.masterMuted=false;this.delay=0;audio.volume=.5;
  audio.addEventListener('ended',()=>{this.current=null;this.delay=6+this.random()*4});
  audio.addEventListener('error',()=>{this.current=null;this.delay=8});
 }
 async load(url='assets/audio/clips.json'){
  try{const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw new Error('manifest');const m=await r.json();this.clips=Array.isArray(m.clips)?m.clips.filter(c=>typeof c.src==='string'&&/^assets\/audio\/selected\/[a-f0-9-]+\/clip-\d+\.wav$/.test(c.src)):[];this.queue=[]}catch{this.clips=[]}
  return this.clips.length;
 }
 canPlay(){return this.active&&!this.paused&&this.enabled&&!this.masterMuted}
 play(){if(!this.current||!this.canPlay())return;const clip=this.current;try{Promise.resolve(this.audio.play()).catch(()=>{if(this.current===clip){this.current=null;this.delay=8}})}catch{this.current=null;this.delay=8}}
 playNext(){if(!this.canPlay()||!this.clips.length||this.current)return;if(!this.queue.length){this.queue=[...this.clips];for(let i=this.queue.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[this.queue[i],this.queue[j]]=[this.queue[j],this.queue[i]]}}this.current=this.queue.shift();this.audio.src=this.current.src;this.play()}
 start(){this.stop();this.active=true;this.delay=.5;this.queue=[];this.playNext()}
 stop(){this.active=false;this.paused=false;this.audio.pause();if(this.current){try{this.audio.currentTime=0}catch{}}this.current=null;this.delay=0}
 pause(){this.paused=true;this.audio.pause()}
 resume(){if(!this.active)return;this.paused=false;if(this.current)this.play();else if(this.delay<=0)this.playNext()}
 setEnabled(value){this.enabled=!!value;if(!this.enabled)this.audio.pause();else if(this.current)this.play();else if(this.canPlay())this.playNext()}
 setMasterMuted(value){this.masterMuted=!!value;if(this.masterMuted)this.audio.pause();else if(this.current)this.play();else if(this.canPlay())this.playNext()}
 setVolume(value){this.audio.volume=Math.max(0,Math.min(1,Number(value)||0))}
 tick(dt){if(!this.canPlay()||this.current)return;this.delay-=dt;if(this.delay<=0)this.playNext()}
}
