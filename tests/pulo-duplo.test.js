import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,jump,update,slide} from '../dist/engine.js';
const fresh=()=>{const g=createGame(()=>.5);g.spawn=g.tieSpawn=g.powerSpawn=999;return g};
function peak(g){let h=0;for(let i=0;i<240;i++){update(g,1/120);h=Math.max(h,g.player.y)}return h}
test('dois toques rapidos produzem salto significativamente mais alto',()=>{
 const a=fresh(),b=fresh();jump(a);jump(b);assert(jump(b));
 const normal=peak(a),double=peak(b);assert(double>normal+90);assert(double<430);assert.equal(b.player.y,0);
});
test('segundo impulso no ar funciona uma vez e renova ao aterrissar',()=>{
 const g=fresh();jump(g);for(let i=0;i<40;i++)update(g,1/120);assert(jump(g));assert.equal(jump(g),false);
 peak(g);assert.equal(g.player.doubleJumpUsed,false);assert(jump(g));assert(jump(g));assert.equal(jump(g),false);
});
test('pulo duplo nao interrompe rasteira e nao rende pontos',()=>{
 const g=fresh();slide(g);assert.equal(jump(g),false);for(let i=0;i<100;i++)update(g,1/120);
 assert(jump(g));assert(jump(g));peak(g);assert.equal(g.score,0);
});
test('pulo duplo nao funciona apos game over',()=>{
 const g=fresh();g.mode='over';assert.equal(jump(g),false);
});
