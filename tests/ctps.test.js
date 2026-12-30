import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,addObstacle,slide,PLAYER_X,FLOOR} from '../dist/engine.js';
test('carteira de trabalho e obstaculo de chao',()=>{
 const g=createGame();addObstacle(g,'ctps',PLAYER_X+35);
 const book=g.objects[0];assert(book.w>0&&book.h>0);assert.equal(book.y+book.h,FLOOR);
 update(g,.016);assert.equal(g.lives,0);assert.equal(g.mode,'over');assert.equal(g.overReason,'ctps');assert.equal(g.notice,'CARTEIRA DE TRABALHO!');
});
test('pular alto evita carteira, rasteira nao',()=>{
 const a=createGame();a.player.y=160;addObstacle(a,'ctps',PLAYER_X+35);update(a,.016);assert.equal(a.lives,3);
 const b=createGame();slide(b);addObstacle(b,'ctps',PLAYER_X+35);update(b,.016);assert.equal(b.mode,'over');assert.equal(b.lives,0);
});
test('quinto obstaculo e CTPS apos introducao',()=>{
 const g=createGame(()=>.5);
 for(let i=0;i<5;i++){g.spawn=0;update(g,.016)}
 assert.deepEqual(g.objects.slice(0,5).map(o=>o.type),['flood','protester','papers','protester','ctps']);
});
test('carteira de trabalho ignora escudo, cafe e invulnerabilidade',()=>{
 for(const protection of ['shield','coffee','invincible']){const g=createGame();if(protection==='invincible')g.player.invincible=1;else g[protection]=protection==='shield'?true:2;addObstacle(g,'ctps',PLAYER_X+35);update(g,.016);assert.equal(g.lives,0);assert.equal(g.mode,'over');assert.equal(g.overReason,'ctps');}
});
