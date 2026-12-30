import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,addKit,addObstacle,PLAYER_X,FLOOR,KIT_POINTS} from '../dist/engine.js';
import {endPresentation} from '../dist/end-presentation.js';
test('kit chuca soma 200 pontos apenas uma vez e sem gravata extra',()=>{
 const g=createGame(()=>.5);addKit(g,PLAYER_X+35,FLOOR-128);update(g,.016);
 assert.equal(g.kitChuca,1);assert.equal(g.ties,0);assert.equal(g.score,Math.floor(g.distance)+KIT_POINTS);
 assert.equal(g.notice,'KIT CHUCA! +200');assert(!g.objects.some(o=>o.type==='kitChuca'));
 update(g,.016);assert.equal(g.kitChuca,1);assert.equal(g.lives,3);
});
test('cada quarto spawn de gravata gera kit',()=>{
 const g=createGame(()=>.5);g.spawn=999;g.powerSpawn=999;for(let i=0;i<4;i++){g.tieSpawn=0;update(g,.016)}
 assert.deepEqual(g.objects.map(o=>o.type),['tie','tie','tie','kitChuca']);
});
test('carteira encerra imediatamente e congela pontuacao',()=>{
 const g=createGame();g.ties=3;g.kitChuca=1;addObstacle(g,'ctps',PLAYER_X+35);update(g,.016);
 assert.equal(g.mode,'over');assert.equal(g.score,Math.floor(g.distance)+500);assert.equal(g.events.filter(x=>x==='over').length,1);
 const score=g.score;update(g,.016);assert.equal(g.score,score);
});
test('modal CLT mantem texto solicitado mesmo com recorde',()=>{
 for(const record of [false,true]){const p=endPresentation('ctps',record);assert.equal(p.title,'DEU CLT!');assert.equal(p.message,'Você esbarrou em uma carteira de trabalho. Volte ao início se não quiser ser CLT.');assert.equal(p.homeHidden,true);assert.match(p.primary,/VOLTAR AO INÍCIO/)}
});
test('modal convencional permanece normal depois de uma partida CLT',()=>{
 assert.equal(endPresentation('lives',false).title,'DEU CAOS!');assert.equal(endPresentation('lives',false).homeHidden,false);assert.match(endPresentation('lives',true).message,/Novo recorde/);assert.equal(createGame().overReason,null)
});
