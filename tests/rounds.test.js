import test from 'node:test';
import assert from 'node:assert/strict';
import {roundsAt,removalsFor,cutCrossed,SCHEDULE} from '../src/rounds.js';
import {resolveRace} from '../src/race.js';
import {ROUNDS,RACE} from '../src/config.js';

const [r1,r2,r3,r4]=ROUNDS.map(r=>r.at),W=RACE.window;

test('rounds derive from time alone and seek deterministically',()=>{
 const a=roundsAt(80);roundsAt(10);roundsAt(119);assert.deepEqual(roundsAt(80),a);
 assert.equal(roundsAt(0).remaining,5);assert.equal(roundsAt(0).music,1);assert.equal(roundsAt(0).light,1);
 assert.equal(roundsAt(119.99).remaining,1);assert.equal(roundsAt(119.99).chairs[RACE.you].gone,0);
});

test('a cut silences the music and darkens the room until the chair has left',()=>{
 const cut=roundsAt(r1+.3);assert.equal(cut.phase,'window');assert.equal(cut.music,0);assert.ok(cut.light<.25);
 assert.equal(cut.chairs[SCHEDULE[0]].gone,0);
 assert.equal(roundsAt(r1+W+RACE.leave).chairs[SCHEDULE[0]].gone,1);
 assert.equal(roundsAt(r1+RACE.resume-.01).music,0);
 assert.ok(Math.abs(roundsAt(r2-1).music-ROUNDS[0].music)<1e-9);
 assert.ok(roundsAt(r2-1).light<roundsAt(r1-1).light);
 assert.equal(roundsAt(r4+20).music,0);assert.equal(roundsAt(r4+20).phase,'silence');
 assert.equal(roundsAt(r2+10).crt,0);assert.equal(roundsAt(r2-1).crt,1);
});

test('losing a round removes guest_004 instead and spares the scheduled chair',()=>{
 const lost=removalsFor(1);assert.equal(lost[1],RACE.you);
 const end=roundsAt(119,lost);assert.equal(end.chairs[RACE.you].gone,1);assert.equal(end.chairs[SCHEDULE[1]].gone,0);assert.equal(end.remaining,1);
 assert.equal(cutCrossed(r1-.01,r1),0);assert.equal(cutCrossed(r1,r1+.1),-1);
});

test('viewers who never press watch the authored schedule',()=>{
 for(const t of [0,r1+W+.1,119])assert.equal(resolveRace([],t).lostRound,-1);
});

test('claiming inside the window seats you; the next service stands you up',()=>{
 const inputs=[r1+.5];
 assert.equal(resolveRace(inputs,r1+.6).status,'seated');
 assert.equal(resolveRace(inputs,r1+RACE.resume+.1).status,'standing');
 assert.equal(resolveRace(inputs,r1+RACE.resume+.1).lostRound,-1);
});

test('sitting before the music stops is a violation that costs that round',()=>{
 const inputs=[r1-2];
 assert.equal(resolveRace(inputs,r1-1).status,'violation');assert.equal(resolveRace(inputs,r1-1).lostRound,0);
 assert.equal(resolveRace(inputs,r1+.1).status,'out');
 // A later claim in the window does not undo the violation.
 assert.equal(resolveRace([r1-2,r1+.3],r1+.5).lostRound,0);
});

test('after joining, a missed window costs the round',()=>{
 const inputs=[r1+.4];
 assert.equal(resolveRace(inputs,r2+W-.01).status,'standing');
 const r=resolveRace(inputs,r2+W);assert.equal(r.status,'out');assert.equal(r.lostRound,1);
});

test('input during removal joins without penalty; later input while out is ignored',()=>{
 const join=[r1+W+1];assert.equal(resolveRace(join,r1+W+1.5).lostRound,-1);
 assert.equal(resolveRace([...join,r2+.2],r2+.3).status,'seated');
 const out=resolveRace([r1-1,r2+.2],r2+.3);assert.equal(out.lostRound,0);assert.deepEqual(out.claimed,[]);
});

test('claiming all four rounds keeps guest_004 as the last chair',()=>{
 const inputs=ROUNDS.map(r=>r.at+.3),race=resolveRace(inputs,119);
 assert.deepEqual(race.claimed,[0,1,2,3]);assert.equal(race.status,'seated');
 assert.equal(roundsAt(119,removalsFor(race.lostRound)).chairs[RACE.you].gone,0);
});
