import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,addKit,addTie,addObstacle,formatLives,PLAYER_X,FLOOR} from '../dist/engine.js';
const fresh=()=>{const g=createGame(()=>.5);g.spawn=g.tieSpawn=g.powerSpawn=999;return g};
function kit(g){addKit(g,PLAYER_X+35,FLOOR-128);update(g,.016)}
test('cada cinco kits concede uma vida mesmo acima de tres',()=>{
 const g=fresh();for(let i=0;i<4;i++)kit(g);assert.equal(g.lives,3);kit(g);assert.equal(g.lives,4);assert.equal(g.score,500);assert(g.notice.includes('+1 VIDA'));
 for(let i=0;i<5;i++)kit(g);assert.equal(g.lives,5);assert.equal(g.score,1000);
 update(g,.016);assert.equal(g.lives,5);
});
test('vida extra recupera vida perdida e gravatas nao contam como kits',()=>{
 const g=fresh();g.lives=1;
 for(let i=0;i<5;i++){addTie(g,PLAYER_X+35,FLOOR-128);update(g,.016)}
 assert.equal(g.lives,1);assert.equal(g.kitChuca,0);
 for(let i=0;i<5;i++)kit(g);assert.equal(g.lives,2);assert.equal(g.score,1000);
});
test('HUD aceita mais de tres vidas sem erro e fica compacto',()=>{
 assert.equal(formatLives(0),'♡ ♡ ♡ ');assert.equal(formatLives(4),'♥ ♥ ♥ ♥ ');assert.equal(formatLives(6),'♥ × 6');
});
test('CTPS continua fatal mesmo com vidas extras',()=>{
 const g=fresh();for(let i=0;i<5;i++)kit(g);assert.equal(g.lives,4);
 addObstacle(g,'ctps',PLAYER_X+35);update(g,.016);assert.equal(g.mode,'over');assert.equal(g.lives,0);assert.equal(g.overReason,'ctps');
});
