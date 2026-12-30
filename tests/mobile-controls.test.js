import {test} from 'node:test';
import assert from 'node:assert/strict';
import {visibleControls} from '../dist/mobile-controls.js';
test('controles ficam a 54% da area visivel mesmo com navegador cobrindo parte do palco',()=>{
 const p=visibleControls({left:0,right:852,top:0,bottom:393},{left:0,right:852,top:0,bottom:300});
 assert.equal(p.y,162);
});
test('posicionamento respeita deslocamento do viewport e do palco',()=>{
 const p=visibleControls({left:10,right:850,top:20,bottom:450},{left:30,right:800,top:70,bottom:350});
 assert(Math.abs(p.y-201.2)<.001);assert.equal(p.left,20);assert.equal(p.right,50);
});
test('sem intersecao nao se posicionam controles',()=>{
 assert.equal(visibleControls({left:0,right:100,top:400,bottom:500},{left:0,right:100,top:0,bottom:200}),null);
});
