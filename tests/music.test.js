import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GameMusic} from '../dist/music.js';
function setup(){
 const createAudio=src=>({src,paused:true,currentTime:0,volume:1,play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true}});
 return new GameMusic({createAudio});
}
test('menu espera interacao e troca sem sobrepor trilhas',()=>{
 const m=setup();assert(m.menu.paused);m.unlock();assert(!m.menu.paused);assert(m.game.paused);
 m.setMode('running');assert(m.menu.paused);assert(!m.game.paused);
 m.setMode('over');assert(m.menu.paused&&m.game.paused);
});
test('mute pausa todas as trilhas e retoma somente a correta',()=>{
 const m=setup();m.unlock();m.setMode('running');m.game.currentTime=4;
 m.setMuted(true);assert(m.menu.paused&&m.game.paused);
 m.setMuted(false);assert(!m.game.paused);assert.equal(m.game.currentTime,4);
 m.setMode('paused');assert(m.game.paused);m.setMode('running');assert.equal(m.game.currentTime,4);
});
test('musica nao toca quando aba oculta ou em modo retrato',()=>{
 const m=setup();m.unlock();m.setBlocked(true);assert(m.menu.paused);m.setBlocked(false);assert(!m.menu.paused);
 m.setVisible(false);assert(m.menu.paused);m.setVisible(true);assert(!m.menu.paused);
});
test('falas reduzem a trilha e volume retorna progressivamente',()=>{
 const m=setup(),normal=m.game.volume;m.tick(.2,true);assert(m.game.volume<normal);
 const quiet=m.game.volume;m.tick(.2,false);assert(m.game.volume>quiet&&m.game.volume<normal);
});
