import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,slide,update,addObstacle,protesterFallFrame,protesterFallMotion,PLAYER_X} from '../dist/engine.js';
test('oito quadros da queda sem repetir a animacao',()=>{
 assert.deepEqual([0,.07,.14,.22,.31,.40,.51,.63,2].map(protesterFallFrame),[0,1,2,3,4,5,6,7,7]);
});
test('movimento continuo e aterrissagem estabilizada',()=>{
 const a=protesterFallMotion(0),b=protesterFallMotion(.2),c=protesterFallMotion(1);
 assert.equal(a.x,0);assert(b.lift>0);assert.equal(c.lift,0);assert.equal(c.squash,1);assert.equal(c.x,18);
 for(let t=0;t<.8;t+=.001){const p=protesterFallMotion(t),q=protesterFallMotion(t+.001);assert(Math.abs(p.x-q.x)<1);assert(Math.abs(p.lift-q.lift)<1)}
});
test('manifestante caido nao causa dano e pontua uma vez',()=>{
 const g=createGame();g.spawn=g.tieSpawn=g.powerSpawn=999;
 slide(g);addObstacle(g,'protester',PLAYER_X+35);update(g,.016);
 const o=g.objects[0];assert(o.knocked);assert.equal(g.lives,3);assert.equal(g.knockdowns,1);
 assert.equal(g.score,Math.floor(g.distance)+75);
 for(let i=0;i<10;i++)update(g,.016);
 assert(o.fallAge>0);assert.equal(g.knockdowns,1);assert.equal(g.lives,3);
});
test('sprite caido continua vivo na animacao ao sair da tela',()=>{
 const g=createGame();g.spawn=g.tieSpawn=g.powerSpawn=999;
 slide(g);addObstacle(g,'protester',PLAYER_X+35);update(g,.016);
 const o=g.objects[0];o.x=-400;o.fallAge=.40;update(g,.016);
 assert(g.objects.includes(o));o.fallAge=.85;update(g,.016);assert(!g.objects.includes(o));
});
