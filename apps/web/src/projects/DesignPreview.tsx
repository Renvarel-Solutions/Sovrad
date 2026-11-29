import {useEffect,useState} from 'react';
import type {ScreenDesign,Workflow,WorkflowDetailResponse} from '@renvarel/architect-core';
import {api} from '../api';
import './project-guide.css';

function Playground({design}:{design:ScreenDesign}) {
  const initial=design.scenarios.find(s=>s.to===design.start);
  const [query,setQuery]=useState(initial?.input??'');
  const [screen,setScreen]=useState(design.start);
  const [check,setCheck]=useState(initial?.check??'');
  const page=design.pages.find(p=>p.id===screen);
  useEffect(()=>{
    if(!page?.after)return;
    const next=page.after;
    const timer=window.setTimeout(()=>setScreen(next.to),next.milliseconds);
    return ()=>window.clearTimeout(timer);
  },[page]);
  if(!page)return <p role="alert">This saved screen is unavailable.</p>;
  const card=page.reading;
  return <div className="sv-preview">
    <div className="sv-preview-head"><span>Interactive design</span><span>{design.versionLabel} · sample data</span></div>
    <div className="sv-preview-grid"><section><h3>{design.title}</h3>
      <form onSubmit={e=>{e.preventDefault();setCheck('');setScreen(design.matches.find(m=>m.value.trim().toLowerCase()===query.trim().toLowerCase())?.to??design.noMatch);}}>
        <label>{design.fieldLabel}<input required type="search" maxLength={100} value={query} onChange={e=>setQuery(e.target.value)}/></label><button>Search</button>
      </form><p className="sv-hint">{design.hint}</p>
      <div aria-live="polite" aria-atomic="true">
        {(page.title||page.message||page.actions.length>0)&&<section className="sv-message"><h4>{page.title}</h4><p>{page.message}</p>
          {page.actions.map((action,i)=><button key={i} onClick={()=>setScreen(action.to)}>{action.label}</button>)}</section>}
        {card&&<article className={'sv-card'+(card.older?' sv-old':'')}><b>{card.label}</b><h4>{card.title}</h4><p>{card.subtitle}</p>
          <strong>{card.value}</strong><span className="sv-weather-icon" aria-hidden="true">{{sun:'☀',cloud:'☁',rain:'☂',none:''}[card.icon]}</span>
          <div>{card.detail}</div><footer>{card.footnote}</footer></article>}
      </div>
    </section><aside><h4>Try a scenario</h4>{design.scenarios.map((s,i)=><button key={i} onClick={()=>{setQuery(s.input);setScreen(s.to);setCheck(s.check);}}>{s.label}</button>)}
    {check&&<p className="sv-hint">{check}</p>}</aside></div>
  </div>;
}

export function DesignPreview({workflow,onSaved}:{workflow:Workflow;onSaved:()=>void}) {
  const [detail,setDetail]=useState<WorkflowDetailResponse|null>(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    const abort=new AbortController();setDetail(null);setError('');
    api.workflow(workflow.id,abort.signal).then(d=>{if(!abort.signal.aborted)setDetail(d);})
      .catch(e=>{if(!abort.signal.aborted)setError(String(e.message??e));});
    return ()=>abort.abort();
  },[workflow.id,workflow.revision,reload]);
  if(!detail?.workflow.design)return <>{error?<p role="alert">{error} <button onClick={()=>setReload(n=>n+1)}>Reload design</button></p>:<p>Opening saved design…</p>}</>;
  const saved=detail.workflow, design=saved.design!;
  const step=saved.steps.find(s=>s.id===design.reviewStepId)!;
  const title='Review screen design '+design.versionLabel;
  const reviews=detail.proposals.filter(p=>p.stepId===step.id&&p.text===title&&p.provenance==='manual'&&
      JSON.stringify(p.proposedRules)===JSON.stringify(step.rules));
  const draft=reviews.find(p=>p.baseRevision===saved.revision&&p.status==='draft');
  const approved=reviews.some(p=>p.status==='approved'&&p.baseRevision+1===saved.revision);
  const rejected=reviews.some(p=>p.baseRevision===saved.revision&&p.status==='rejected');
  async function review(action:'prepare'|'approve'|'reject'):Promise<void>{
    if(busy)return;setBusy(true);setError('');
    try{
      if(action==='prepare'){
        await api.manualProposal({workflowId:saved.id,stepId:step.id,baseRevision:saved.revision,text:title,
          proposedRules:step.rules,explanation:'Review of the saved screen and rules. Implementation requires a separate instruction.'});
      }else if(draft){await api.decide(draft.id,action);}
      const fresh=await api.workflow(saved.id);setDetail(fresh);onSaved();
    }catch(e){setError(e instanceof Error?e.message:'Could not record the review. Reload the design to check its saved status.');}
    finally{setBusy(false);}
  }
  return <section aria-label="Saved screen design">
    <Playground key={saved.id+':'+saved.revision} design={design}/>
    <div className="sv-decision"><b>{approved?'Design approved':draft?'Awaiting your design approval':rejected?'Design changes requested':'Draft design'}</b>
      <p>Review applies to this saved screen and its rules. Coding requires a separate instruction.</p>
      <details><summary>Rules included in this review</summary>{saved.steps.map(s=><div key={s.id}><strong>{s.title}</strong><ul>{s.rules.map((rule,i)=><li key={i}>{rule}</li>)}</ul></div>)}</details>
      {reviews.length>0&&<details><summary>Design review history</summary>{reviews.map(p=><p key={p.id}>Revision {p.baseRevision} · {p.status==='draft'?'Awaiting review':p.status} · submitted {new Date(p.createdAt).toLocaleString()}</p>)}</details>}
      {error&&<p role="alert">{error} <button onClick={()=>setReload(n=>n+1)}>Reload design</button></p>}
      {draft?<div className="item-actions"><button className="primary-button" disabled={busy} onClick={()=>void review('approve')}>Approve this design</button>
        <button className="secondary-button" disabled={busy} onClick={()=>void review('reject')}>Request changes</button></div>:
        !approved&&<button className="secondary-button" disabled={busy} onClick={()=>void review('prepare')}>Prepare design review</button>}
    </div>
  </section>;
}
