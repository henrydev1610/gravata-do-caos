import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,update,addTie,addKit,PLAYER_X,FLOOR} from '../dist/engine.js';
test('gravata e kit rendem 100 e cada rasteira rende um ponto',()=>{
 const g=createGame(()=>.5);g.spawn=g.tieSpawn=g.powerSpawn=999;
 for(let i=0;i<1500;i++)update(g,.016);
 assert.equal(g.score,0);assert(g.distance>0);
 addTie(g,PLAYER_X+35,FLOOR-128);update(g,.016);assert.equal(g.score,100);
 addKit(g,PLAYER_X+35,FLOOR-128);update(g,.016);assert.equal(g.score,200);
 g.knockdowns=5;update(g,.016);assert.equal(g.score,205);
 for(let i=0;i<100;i++)update(g,.016);assert.equal(g.score,205);
});
