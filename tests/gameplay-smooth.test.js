import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,jump,slide,addObstacle,PLAYER_X} from '../dist/engine.js';
import {createFixedStepper,capturePose,interpolateGame} from '../dist/game-loop.js';
const fresh=()=>{const g=createGame(()=>.5);g.spawn=g.tieSpawn=g.powerSpawn=999;return g};
test('simulacao fixa produz mesma partida em 30, 60 e 144 Hz',()=>{
 const result=[30,60,144].map(hz=>{
  const g=fresh(),clock=createFixedStepper();
  for(let i=0;i<hz*2;i++)clock.advance(1/hz,dt=>update(g,dt));
  return [g.time,g.distance,g.score,g.speed];
 });
 assert.deepEqual(result[0],result[1]);assert.deepEqual(result[1],result[2]);
});
test('atraso extremo nao gera salto gigantesco de fisica',()=>{
 let elapsed=0;const clock=createFixedStepper();clock.advance(4,dt=>elapsed+=dt);
 assert(elapsed<=.1000001);assert(elapsed>=.09);
 clock.reset();let count=0;clock.advance(0,()=>count++);assert.equal(count,0);
});
test('interpolacao visual nao altera o estado real',()=>{
 const g=fresh();addObstacle(g,'chair',800);const before=capturePose(g);
 jump(g);update(g,1/120);
 const x=g.objects[0].x,y=g.player.y,v=interpolateGame(g,before,.5);
 assert(v.objects[0].x>x&&v.objects[0].x<800);
 assert(v.player.y>0&&v.player.y<y);assert.equal(g.player.y,y);assert.equal(g.objects[0].x,x);
});
test('salto pressionado pouco antes da aterrissagem fica na fila',()=>{
 const g=fresh();g.player.y=20;g.player.vy=-400;assert.equal(jump(g),false);
 for(let i=0;i<12;i++)update(g,1/120);
 assert(g.player.vy>0);assert(g.player.y>0);
});
test('rasteira pressionada pouco antes de aterrissar fica na fila',()=>{
 const g=fresh();g.player.y=20;g.player.vy=-400;assert.equal(slide(g),false);
 for(let i=0;i<12;i++)update(g,1/120);
 assert(g.player.slide>0);
});
test('spam de rasteira nao reinicia o tempo do golpe',()=>{
 const g=fresh();assert(slide(g));
 for(let i=0;i<32;i++){update(g,1/120);assert.equal(slide(g),false)}
 assert(g.player.slide<.45);
});
test('salto duplo funciona no mesmo frame, terceiro e bloqueado',()=>{
 const g=fresh();assert(jump(g));assert(jump(g));assert.equal(jump(g),false);
 assert.equal(g.events.filter(e=>e==='jump').length,2);
});
