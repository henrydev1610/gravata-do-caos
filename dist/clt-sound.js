import {TripSound} from './trip-sound.js';
export class CltSound{
 constructor({sound=new TripSound({url:'assets/audio/sfx/clt-derrota.wav'})}={}){this.sound=sound;this.serial=0}
 prepare(context){return this.sound.prepare(context)}
 play(context,output,allowed,fallback){
  const token=++this.serial;
  if(!allowed())return;
  if(this.sound.play(context,output))return;
  Promise.resolve(this.prepare(context)).then(()=>{
   if(token!==this.serial||!allowed())return;
   if(!this.sound.play(context,output))fallback?.();
  }).catch(()=>{if(token===this.serial&&allowed())fallback?.()});
 }
 stop(){this.serial++;this.sound.stop()}
}
