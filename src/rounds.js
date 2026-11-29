import {ROUNDS,RACE} from './config.js';
import {smooth} from './timeline.js';

// Pure round state: everything derives from playback time and the removal order,
// so seeking never needs playback history.
export const SCHEDULE=ROUNDS.map(r=>r.seat);
export const removalsFor=(lostRound=-1)=>SCHEDULE.map((seat,k)=>k===lostRound?RACE.you:seat);

// Deterministic relay chatter while the room is dark.
const chatter=since=>Math.sin(since*53)*Math.sin(since*17.3)>.1?1:0;

export function roundsAt(t,removals=SCHEDULE){
 const chairs=Array.from({length:5},()=>({gone:0,kind:''}));
 let light=1,music=1,round=-1,phase='service',flicker=0,crt=1;
 ROUNDS.forEach((r,k)=>{
  if(t<r.at)return;
  const since=t-r.at,W=RACE.window;
  round=k;
  chairs[removals[k]]={gone:smooth((since-W)/RACE.leave),kind:r.kind};
  flicker=since<W?chatter(since):0;
  light=since<W?.08+.14*flicker:.22+(r.light-.22)*smooth((since-W)/2);
  music=since<RACE.resume?0:r.music*smooth((since-RACE.resume)/2);
  phase=since<W?'window':since<RACE.resume?'removal':r.music>0?'service':'silence';
  if(r.kind==='broadcast')crt=since<W?flicker:0;
 });
 return {round,phase,light,music,flicker,crt,chairs,remaining:chairs.filter(c=>c.gone<1).length};
}

// Index of the round whose cut falls in (from, to], or -1. Used for one-shot sounds.
export function cutCrossed(from,to){return ROUNDS.findIndex(r=>from<r.at&&to>=r.at)}
