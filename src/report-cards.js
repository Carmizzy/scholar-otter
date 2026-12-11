import {validateAccount} from './accounts.js';
import {stats,localDate} from './engine.js';

// The first profile owns this local account. This role is not a password or PIN.
export function createReportCards(account,items,date=localDate()){
  if(!validateAccount(account))throw new Error('Invalid account data.');
  const ownerProfileId=account.profiles[0]?.id;
  if(!ownerProfileId||account.activeProfileId!==ownerProfileId)throw new Error('Switch to the account owner profile to view report cards.');
  return {ownerProfileId,learners:account.profiles.filter(entry=>entry.id!==ownerProfileId).map(({id,state,color})=>{
    const known=new Set(items.map(item=>item.id));
    const records=Object.entries(state.items).filter(([id])=>known.has(id)).map(([,progress])=>progress);
    const answersPracticed=records.reduce((sum,p)=>sum+p.reviews,0);
    const correctAnswers=records.reduce((sum,p)=>sum+p.correct,0);
    const practiceDates=Object.keys(state.daily).filter(date=>state.daily[date]>0).sort();
    return {id,name:state.profile.name,ageBand:state.profile.ageBand,color,report:stats(state,items,date),
      answersPracticed,correctAnswers,practiceAccuracy:answersPracticed?Math.round(100*correctAnswers/answersPracticed):null,
      practiceDays:practiceDates.length,lastPracticed:practiceDates.at(-1)||null,
      unfinished:state.active?{subject:state.active.subject,answered:state.active.answered,total:state.active.queue.length}:null};
  })};
}
