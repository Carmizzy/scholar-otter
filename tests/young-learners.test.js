import test from 'node:test';
import assert from 'node:assert/strict';
import {newAccount,addProfile,accountState,validateAccount} from '../src/accounts.js';
import {validateState} from '../src/schema.js';
import {itemView} from '../src/engine.js';

test('profiles aged five and under are accepted without changing existing age bands',()=>{
  for(const ageBand of ['preschool','child','teen','adult']){
    const account=addProfile(newAccount(),{name:'Learner',ageBand},'learner');
    assert.equal(validateAccount(account),true);
    assert.equal(validateState(accountState(account)),true);
    assert.equal(accountState(account).profile.ageBand,ageBand);
  }
});

test('young learners use the existing child explanation when preschool text is not authored',()=>{
  const item={prompt:'Base',example:'Base context',explanation:'Base explanation',byAge:{child:{prompt:'Child',example:'Child context',explanation:'Child explanation'}}};
  assert.equal(itemView(item,'preschool').prompt,'Child');
  assert.equal(itemView(item,'preschool').explanation,'Child explanation');
});
