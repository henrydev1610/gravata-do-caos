export class TripSound{
 constructor({fetcher=globalThis.fetch,url='assets/audio/sfx/trip-yelp.mp3'}={}){
  this.context=null;this.buffer=null;this.pending=null;this.active=null;
  this.bytes=Promise.resolve().then(()=>fetcher(url)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 }
 prepare(context){
  if(this.context!==context){this.stop();this.context=context;this.buffer=null;this.pending=null}
  if(this.pending)return this.pending;
  this.pending=this.bytes.then(data=>data?context.decodeAudioData(data.slice(0)):null).then(buffer=>{
   if(this.context===context)this.buffer=buffer;
   return buffer;
  }).catch(()=>null);
  return this.pending;
 }
 play(context,output){
  if(context!==this.context||!this.buffer||!output)return false;
  this.stop();
  try{
   const source=context.createBufferSource();
   source.buffer=this.buffer;
   source.connect(output);
   source.onended=()=>{if(this.active===source)this.active=null;try{source.disconnect()}catch{}};
   this.active=source;
   source.start(0, 0, Math.min(1, this.buffer.duration || 1));
   return true;
  }catch{this.active=null;return false}
 }
 stop(){
  if(!this.active)return;
  const source=this.active;this.active=null;
  try{source.stop()}catch{}
  try{source.disconnect()}catch{}
 }
}
