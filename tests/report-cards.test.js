import test from 'node:test';
import assert from 'node:assert/strict';
import {newAccount,addProfile,selectProfile,saveProfile,accountState} from '../src/accounts.js';
import * as reports from '../src/report-cards.js';
import {startSession,submitAnswer,advanceSession} from '../src/engine.js';
const date='2026-10-26';
const item={id:'math-one',subject:'math',topicId:'addition',answer:'4',accepted:[],explanation:'Two and two make four.'};
const ownerAccount=()=>addProfile(newAccount(),{name:'Owner',ageBand:'adult'},'owner');

test('report cards are available only from the first profile, excluding its own card',()=>{
  let account=addProfile(ownerAccount(),{name:'Young learner',ageBand:'preschool'},'young');
  assert.throws(()=>reports.createReportCards(account,[item],date),/owner/i);
  account=selectProfile(account,'owner');
  const result=reports.createReportCards(account,[item],date);
  assert.equal(result.ownerProfileId,'owner');
  assert.equal(result.learners.length,1);
  assert.equal(result.learners[0].id,'young');
  assert.equal(result.learners[0].ageBand,'preschool');
  assert.equal(result.learners[0].practiceAccuracy,null);
  assert.equal(result.learners[0].lastPracticed,null);
  assert.equal(result.learners[0].report.practiced,0);
});

test('reports count reviewed items and completed lessons, preserve unfinished work, and never mutate learners',()=>{
  let account=addProfile(ownerAccount(),{name:'Kai',ageBand:'child'},'kai');
  const started=startSession(accountState(account),[item],{subject:'math',date});
  account=saveProfile(account,started,'kai');
  let view=reports.createReportCards(selectProfile(account,'owner'),[item],date).learners[0];
  assert.equal(view.report.practiced,0);
  assert.equal(view.unfinished.subject,'math');
  const answered=submitAnswer(started,[item],'4',{date});
  account=saveProfile(account,advanceSession(answered,{date}),'kai');
  account=selectProfile(account,'owner');const original=structuredClone(account);
  view=reports.createReportCards(account,[item],date).learners[0];
  assert.equal(view.report.completedSessions,1);
  assert.equal(view.report.bySubject.math.practiced,1);
  assert.equal(view.answersPracticed,1);
  assert.equal(view.correctAnswers,1);
  assert.equal(view.practiceAccuracy,100);
  assert.equal(view.lastPracticed,date);
  assert.equal(view.unfinished,null);
  assert.deepEqual(account,original);
});

test('an owner without other learners gets an empty report collection',()=>{
  assert.deepEqual(reports.createReportCards(ownerAccount(),[item],date).learners,[]);
});
