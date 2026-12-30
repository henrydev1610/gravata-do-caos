import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
    createGame,
    update,
    slide,
    addObstacle,
    PLAYER_X
} from '../dist/engine.js';

function landing(shield=false,distance=200) {
    const g=createGame();

    g.spawn=g.tieSpawn=g.powerSpawn=999;
    g.distance=distance;
    g.shield=shield;
    g.player.y=130;
    g.player.vy=-300;

    addObstacle(g,'protester',PLAYER_X+35);
    update(g,.04);

    return g;
}

test('pulo errado derruba manifestante e penaliza jogador',()=>{
    const g=landing();
    const o=g.objects[0];

    assert(o.knocked);
    assert.equal(o.fallAge,0);
    assert.equal(g.lives,2);
    assert.equal(g.knockdowns,0);
    assert.equal(g.landingPenalty,50);
    assert.equal(g.score,Math.floor(g.distance)-50);

    update(g,.016);

    assert(o.fallAge>0);
    assert.equal(g.landingPenalty,50);
});

test('escudo protege vida mas nao impede perda de pontos',()=>{
    const g=landing(true);

    assert.equal(g.lives,3);
    assert.equal(g.shield,false);
    assert(g.objects[0].knocked);
    assert.equal(g.landingPenalty,50);
});

test('pontuacao nunca fica negativa',()=>{
    const g=landing(false,0);

    assert.equal(g.score,0);
    assert(g.landingPenalty<50);
});

test('rasteira continua dando 75 pontos sem perder vida',()=>{
    const g=createGame();

    slide(g);
    addObstacle(g,'protester',PLAYER_X+35);
    update(g,.016);

    assert.equal(g.knockdowns,1);
    assert.equal(g.landingPenalty,0);
    assert.equal(g.lives,3);
    assert.equal(g.score,Math.floor(g.distance)+75);
});
