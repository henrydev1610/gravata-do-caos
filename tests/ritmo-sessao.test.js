import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,slide,addObstacle,PLAYER_X} from '../dist/engine.js';
test('ritmo progresivo tem limite de 700 e niveis em 45 e 90 segundos',()=>{
 const g=createGame();g.spawn=g.tieSpawn=g.powerSpawn=999;
 for(const [time,level] of [[0,1],[44,1],[45,2],[89,2],[90,3],[180,3]]){
  g.time=time;update(g,.016);assert.equal(g.level,level);assert(g.speed<=700);assert(g.speed>=420);
 }
});
test('inicio da sessao tem obstaculos mais espacados e CTPS so no quinto',()=>{
 const g=createGame(()=>.5);g.tieSpawn=g.powerSpawn=999;
 const types=[];
 for(let i=0;i<5;i++){g.spawn=0;update(g,.016);types.push(g.objects.at(-1).type);assert(g.spawn>=1.8)}
 assert.deepEqual(types,['flood','protester','papers','protester','ctps']);
 assert(g.ctpsReadyAt-g.time>=14);
});
test('intervalo de obstaculo nunca fica menor que 1,35s',()=>{
 const g=createGame(()=>0);g.time=180;g.spawnCount=5;g.spawn=0;update(g,.016);assert(g.spawn>=1.35);
});
test('rasteira soma exatamente um ponto e nunca repete no mesmo manifestante',()=>{
 const g=createGame();g.spawn=g.tieSpawn=g.powerSpawn=999;slide(g);addObstacle(g,'protester',PLAYER_X+35);update(g,.016);
 assert.equal(g.score,1);assert.equal(g.knockdowns,1);assert.equal(g.notice,'RASTEIRA! +1');
 for(let i=0;i<20;i++)update(g,.016);assert.equal(g.score,1);assert.equal(g.knockdowns,1);
});
