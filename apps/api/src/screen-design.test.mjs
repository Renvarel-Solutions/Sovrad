import test from 'node:test';
import assert from 'node:assert/strict';
import {bootstrap,fixture,get,post} from './experience-fixture.mjs';
import {makeProject,workflowBody} from './endpoint-security-fixture.mjs';

const design = {
  format:1,title:'Fictional lookup',versionLabel:'v1',reviewStepId:'inspect',
  fieldLabel:'Find a place',hint:'Example data',start:'ready',noMatch:'empty',
  matches:[{value:'Sample',to:'ready'}],scenarios:[{label:'Found',input:'Sample',to:'ready',check:'Look for the selected place.'}],
  pages:[{id:'ready',title:'Sample result',message:'A fictional reading.',actions:[]},{id:'empty',title:'No match',message:'Try again.',actions:[]}],
};

test('design snapshot, history and review remain scoped to an accessible planning project',async t=>{
  const f=fixture(t);await bootstrap(f);
  const p=makeProject(f),url='/api/projects/'+p.id+'/workflows';
  const body={...workflowBody(f,p.id),design};
  const saved=await post(f,url,body);assert.equal(saved.statusCode,201,saved.body);
  const id=saved.json().workflow.id;
  const savedUrl='/api/workflows/'+id;
  const value=(await get(f,savedUrl)).json();
  assert.deepEqual(value.workflow.design,design);
  assert.deepEqual(value.history[0].workflow.design,design);
  const proposal=(await post(f,'/api/proposals',{workflowId:id,stepId:'inspect',baseRevision:1,text:'Review screen design v1',proposedRules:body.steps[0].rules})).json().proposal;
  assert.equal((await post(f,'/api/proposals/'+proposal.id+'/decision',{action:'approve'})).statusCode,200);
  assert.equal((await get(f,savedUrl)).json().history.length,2);
  assert.equal((await get(f,'/api/health')).json().runnerEnabled,false);
  assert.equal(f.storage.registry.project(p.id).grant,'planning_only');
  await f.reopen(false);
  assert.deepEqual((await get(f,savedUrl)).json().workflow.design,design);
  assert.equal((await get(f,savedUrl)).json().proposals.find(p=>p.id===proposal.id).status,'approved');
  await bootstrap(f);
  await post(f,'/api/workspace/access',{mode:'selected',selectedProjectIds:[]});
  for(const path of [url,savedUrl]) {
    const hidden=await get(f,path);
    assert.equal(hidden.statusCode,404);
    assert.doesNotMatch(hidden.body,/Fictional lookup|Sample result/);
  }
});

test('invalid design fields and references never create a workflow or revision',async t=>{
  const f=fixture(t),p=makeProject(f),body=workflowBody(f,p.id);
  for(const invalid of [{...design,start:'missing'},{...design,pages:[...design.pages,design.pages[0]]},
    {...design,reviewStepId:'missing'},{...design,html:'unsupported markup'},
    {...design,pages:[{...design.pages[0],after:{to:'ready',milliseconds:500}},design.pages[1]]}]) {
    const result=await post(f,'/api/projects/'+p.id+'/workflows',{...body,design:invalid});
    assert.equal(result.statusCode,400,result.body);
    assert.equal(f.storage.registry.project(p.id).mapRevision,body.expectedMapRevision);
    assert.equal(f.storage.workflows(p.id).length,0);
  }
});
