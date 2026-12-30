import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,slide,addObstacle,PLAYER_X} from '../dist/engine.js';
function landing(shield=false,ties=2){
 const g=createGame();g.spawn=g.tieSpawn=g.powerSpawn=999;
 g.ties=ties;g.shield=shield;g.player.y=130;g.player.vy=-300;
 addObstacle(g,'protester',PLAYER_X+35);update(g,.04);return g;
}
test('pulo errado derruba manifestante, perde vida e 50 pontos',()=>{
 const g=landing(),o=g.objects[0];
 assert(o.knocked);assert.equal(o.fallAge,0);assert.equal(g.lives,2);
 assert.equal(g.knockdowns,0);assert.equal(g.landingPenalty,50);assert.equal(g.score,150);
 update(g,.016);assert(o.fallAge>0);assert.equal(g.landingPenalty,50);
});
test('escudo preserva vida mas nao remove penalidade de pontos',()=>{
 const g=landing(true);assert.equal(g.lives,3);assert.equal(g.shield,false);
 assert(g.objects[0].knocked);assert.equal(g.landingPenalty,50);assert.equal(g.score,150);
});
test('pontuacao nunca fica negativa',()=>{
 const g=landing(false,0);assert.equal(g.score,0);assert.equal(g.landingPenalty,0);
});
test('rasteira continua derrubando sem perder vida e sem dar pontos',()=>{
 const g=createGame();slide(g);addObstacle(g,'protester',PLAYER_X+35);update(g,.016);
 assert.equal(g.knockdowns,1);assert.equal(g.landingPenalty,0);assert.equal(g.lives,3);assert.equal(g.score,0);
});
