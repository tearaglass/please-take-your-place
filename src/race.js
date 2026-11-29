import {ROUNDS,RACE} from './config.js';

// Race rules, resolved from the input times recorded in the current loop.
// Service: from the music's return (or 00:00) until the cut. Any input there is a violation.
// Window: RACE.window seconds after the cut. The first input there claims the round.
// Removal: after the window until the music returns. Input there is ignored (but joins).
// The first input of a loop joins the race; viewers who never press see the authored schedule.
// A violation or a missed window loses that round: guest_004's chair leaves instead of the
// scheduled one, and the viewer is out until the loop restarts.
export function resolveRace(inputs,t){
 const seen=inputs.filter(at=>at<=t).sort((a,b)=>a-b);
 const result={joined:seen.length>0,status:'watching',lostRound:-1,claimed:[],violation:-1,round:-1};
 if(!result.joined)return result;
 const joinedAt=seen[0];
 result.status='standing';
 for(let k=0;k<ROUNDS.length;k++){
  const cut=ROUNDS[k].at,close=cut+RACE.window,open=k?ROUNDS[k-1].at+RACE.resume:0;
  if(close<=joinedAt)continue; // round finished before the viewer joined
  if(t<open)break;
  result.round=k;
  const early=seen.find(at=>at>=open&&at<cut);
  if(early!==undefined){result.violation=k;result.lostRound=k;result.status=t<cut?'violation':'out';return result}
  if(t<cut){result.status='standing';break}
  const claim=seen.find(at=>at>=cut&&at<close);
  if(claim!==undefined){result.claimed.push(k);result.status='seated';continue}
  if(t<close){result.status='standing';break}
  result.lostRound=k;result.status='out';return result;
 }
 if(result.status==='seated'&&t>=ROUNDS[result.round].at+RACE.resume)result.status=result.round===ROUNDS.length-1?'seated':'standing';
 return result;
}
