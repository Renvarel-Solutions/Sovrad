import {useEffect,useState} from 'react';
import type {RegisteredProject,Workflow} from '@renvarel/architect-core';
import {api} from '../api';
import {DesignPreview} from './DesignPreview';

const sections=['What can it do?','How does it work?','Designs','History'] as const;
type Section=typeof sections[number];
type ActivityRow=Awaited<ReturnType<typeof api.projectActivity>>['events'][number];
const eventNames:Record<string,string>={created:'Project created',map_changed:'Project map updated',access_changed:'Project access updated',authority_revoked:'Project permissions changed'};

function Activity({projectId}:{projectId:string}) {
  const [rows,setRows]=useState<ActivityRow[]>([]),[after,setAfter]=useState(0),[end,setEnd]=useState(false);
  const [error,setError]=useState(''),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
  useEffect(()=>{
    const abort=new AbortController();setLoading(true);setError('');
    api.projectActivity(projectId,after,abort.signal).then(v=>{
      if(abort.signal.aborted)return;
      setRows(prev=>after?[...new Map([...prev,...v.events].map(row=>[row.sequence,row])).values()]:v.events);
      setEnd(v.events.length<50);setLoading(false);
    }).catch(e=>{if(!abort.signal.aborted){setRows([]);setAfter(0);setError(e.message);setLoading(false);}});
    return ()=>abort.abort();
  },[projectId,after,retry]);
  return <div><p>Project activity is shown oldest first. Work &amp; results holds your notes and test reports. Open a workflow to inspect its rule revisions.</p>
    {rows.map(row=><p key={row.sequence}><time>{new Date(row.time).toLocaleString()}</time> · <b>{eventNames[row.kind]??row.kind.replaceAll('_',' ')}</b> · {row.detail}</p>)}
    {error?<p role="alert">{error} <button onClick={()=>setRetry(r=>r+1)}>Retry</button></p>:loading?<p>Loading activity…</p>:!rows.length?<p>No activity recorded yet.</p>:!end&&<button className="secondary-button" onClick={()=>setAfter(rows[rows.length-1].sequence)}>Load more history</button>}
  </div>;
}

export function ProjectGuide({project,refreshToken,onOpen}:{project:RegisteredProject;refreshToken:number;onOpen:(workflowId:string)=>void}) {
  const [section,setSection]=useState<Section>('What can it do?');
  const [maps,setMaps]=useState<Workflow[]>([]),[error,setError]=useState(''),[ready,setReady]=useState(false);
  const [selected,setSelected]=useState(''),[search,setSearch]=useState(''),[revision,setRevision]=useState(0);
  useEffect(()=>{
    const abort=new AbortController();
    setReady(false);setError('');
    api.projectMaps(project.id,abort.signal).then(v=>{if(!abort.signal.aborted){setMaps(v.workflows);setReady(true);}})
      .catch(e=>{if(!abort.signal.aborted){setMaps([]);setError(e.message);}});
    return ()=>abort.abort();
  },[project.id,project.mapRevision,project.grantRevision,refreshToken,revision]);
  const designs=maps.filter(w=>w.design);
  const selectedDesign=designs.find(w=>w.id===selected)??designs[0];
  const words=search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const match=(text:string):boolean=>words.every(w=>text.toLowerCase().includes(w));
  const results=maps.flatMap(w=>w.steps.filter(s=>match([w.name,s.title,s.purpose,...s.rules,s.errorBehavior].join(' '))).map(s=>({w,s})));
  return <section className="sv-guide" aria-label="Ask Sovrad">
    <h2>Ask Sovrad</h2><p>Read the answers saved with this project.</p>
    <div className="sv-nav">{sections.map(label=><button key={label} aria-pressed={section===label} onClick={()=>{setSection(label);setSearch('');}}>{label}</button>)}</div>
    {error?<p role="alert">{error} <button onClick={()=>setRevision(n=>n+1)}>Retry</button></p>:!ready?<p>Reading saved project records…</p>:<>
      {section==='What can it do?'&&<div><p>{project.description||'Add a description in Edit project.'}</p>
        {maps.map(w=><p key={w.id}><b>{w.name}</b> · {w.description||'No description saved.'}</p>)}
        <p>Modules and their planning or implementation status are listed below.</p></div>}
      {section==='How does it work?'&&<div><label>Find a saved rule or step<input type="search" placeholder="For example, search for retry" value={search} onChange={e=>setSearch(e.target.value)}/></label>
        {results.map(({w,s})=><details key={w.id+'/'+s.id}><summary>{s.title}</summary><p>{s.purpose}</p>
          <ul>{s.rules.map((rule,i)=><li key={i}>{rule}</li>)}</ul>{s.errorBehavior&&<p>{s.errorBehavior}</p>}
          <button className="secondary-button" onClick={()=>onOpen(w.id)}>Open {w.name}</button></details>)}
        {!results.length&&<p>No saved steps match this search.</p>}</div>}
      {section==='Designs'&&(selectedDesign?<><label>Saved design<select value={selectedDesign.id} onChange={e=>setSelected(e.target.value)}>
        {designs.map(w=><option key={w.id} value={w.id}>{w.design?.title} · {w.design?.versionLabel}</option>)}</select></label>
        <DesignPreview key={selectedDesign.id} workflow={selectedDesign} onSaved={()=>setRevision(n=>n+1)}/></>:<p>No screen design has been saved for this project.</p>)}
      {section==='History'&&<Activity projectId={project.id}/>}
    </>}
  </section>;
}
