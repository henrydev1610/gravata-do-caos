import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,addObstacle,slide,PLAYER_X,FLOOR} from '../dist/engine.js';
import {CltSound} from '../dist/clt-sound.js';
test('CTPS alterna chao e alta respeitando intervalo',()=>{
 const g=createGame(()=>.5);g.tieSpawn=g.powerSpawn=999;
 for(let i=0;i<5;i++){g.spawn=0;update(g,.016)}
 assert.equal(g.objects[4].type,'ctps');assert.equal(g.objects[4].y+g.objects[4].h,FLOOR);
 g.random=()=>.99;g.spawn=0;update(g,.016);
 assert.equal(g.objects.filter(o=>o.type==='ctps').length,1);
 g.time=g.ctpsReadyAt;g.spawn=0;update(g,.016);
 g.time=g.ctpsReadyAt;g.spawn=0;update(g,.016);
 const books=g.objects.filter(o=>o.type==='ctps');assert.equal(books.length,3);
 assert.equal(books[1].y+books[1].h,FLOOR-100);assert.equal(books[2].y+books[2].h,FLOOR);
});
test('CTPS elevada encerra ao correr, mas rasteira passa por baixo',()=>{
 const a=createGame();addObstacle(a,'ctps',PLAYER_X+35,true);update(a,.016);assert.equal(a.overReason,'ctps');assert.equal(a.mode,'over');
 const b=createGame();slide(b);addObstacle(b,'ctps',PLAYER_X+35,true);update(b,.016);assert.equal(b.mode,'running');assert.equal(b.lives,3);
});
test('CTPS elevada tem colisor fixo, e rasteira nao protege no chao',()=>{
 const a=createGame();addObstacle(a,'ctps',PLAYER_X+35,true);const y=a.objects[0].y;update(a,.016);assert.equal(a.objects[0].y,y);
 const b=createGame();slide(b);addObstacle(b,'ctps',PLAYER_X+35,false);update(b,.016);assert.equal(b.overReason,'ctps');
});
test('vinheta toca pelo canal geral e para ao voltar ao menu ou silenciar',()=>{
 let plays=0,stops=0;const fx=new CltSound({sound:{prepare:()=>Promise.resolve(),play:()=>{plays++;return true},stop:()=>{stops++}}});
 fx.play({}, {},()=>true);assert.equal(plays,1);fx.stop();assert.equal(stops,1);
 fx.play({}, {},()=>false);assert.equal(plays,1);
});
test('vinheta ainda carregando nao toca apos sair do game over',async()=>{
 let resolve,plays=0,fallbacks=0;const fx=new CltSound({sound:{prepare:()=>new Promise(r=>{resolve=r}),play:()=>{plays++;return false},stop:()=>{}}});
 fx.play({}, {},()=>true,()=>fallbacks++);fx.stop();resolve();await Promise.resolve();await Promise.resolve();
 assert.equal(plays,1);assert.equal(fallbacks,0);
});
test('falha do audio usa efeito de derrota existente uma vez',async()=>{
 let fallback=0;const fx=new CltSound({sound:{prepare:async()=>null,play:()=>false,stop:()=>{}}});
 fx.play({}, {},()=>true,()=>fallback++);await Promise.resolve();await Promise.resolve();assert.equal(fallback,1);
});
