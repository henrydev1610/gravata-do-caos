import {test} from 'node:test';
import assert from 'node:assert/strict';
import {computeViewport} from '../dist/mobile-viewport.js';
import {W,H,setViewport,createGame,addObstacle,addTie,FLOOR} from '../dist/engine.js';
test('iPhone paisagem usa canvas proporcional e maior area de jogo',()=>{
 for(const [width,height] of [[852,393],[852,320],[844,390],[667,375]]){
  const view=computeViewport(width,height,true);
  assert(Math.abs(view.width/view.height-width/height)<.002);
  assert(view.height>=620&&view.height<=720);assert(view.width>=1000);
 }
});
test('desktop mantem resolucao original',()=>assert.deepEqual(computeViewport(1440,900,false),{width:1280,height:720}));
test('obstaculos e gravatas surgem fora do novo viewport',()=>{
 const view=computeViewport(852,320,true);setViewport(view.width,view.height);
 try{assert.equal(W,view.width);assert.equal(H,view.height);const g=createGame();addObstacle(g,'ctps');addTie(g);assert(g.objects.every(o=>o.x>W));assert.equal(g.objects[0].y+g.objects[0].h,FLOOR)}
 finally{setViewport()}
});
