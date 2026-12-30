import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TripSound} from '../dist/trip-sound.js';
const fetcher=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});
function fakeContext(){
 const sources=[];
 const context={sources,decodeAudioData:async()=>({sample:true}),createBufferSource(){
  const s={started:false,stopped:false,connected:null,connect(out){this.connected=out},start(){this.started=true},stop(){this.stopped=true},disconnect(){}};
  sources.push(s);return s;
 }};
 return context;
}
test('grito carregado toca pelo canal de audio geral',async()=>{
 const fx=new TripSound({fetcher}),ctx=fakeContext(),output={master:true};
 await fx.prepare(ctx);assert(fx.play(ctx,output));
 assert(ctx.sources[0].started);assert.equal(ctx.sources[0].connected,output);
});
test('novo grito evita sobreposicao e mute pode parar efeito',async()=>{
 const fx=new TripSound({fetcher}),ctx=fakeContext(),output={};
 await fx.prepare(ctx);fx.play(ctx,output);fx.play(ctx,output);
 assert(ctx.sources[0].stopped);assert(ctx.sources[1].started);fx.stop();assert(ctx.sources[1].stopped);
});
test('falha no arquivo usa fallback sem quebrar jogo',async()=>{
 const fx=new TripSound({fetcher:async()=>{throw Error('offline')}}),ctx=fakeContext();
 await fx.prepare(ctx);assert.equal(fx.play(ctx,{}),false);
});
