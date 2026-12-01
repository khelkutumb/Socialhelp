"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Workspace={id:string;platform:string;name:string;brand_voice:string|null};
type HistoryItem={id:string;workspace_id:string;tool_key:string;content:string;is_saved:boolean;created_at:string};
const labels:Record<string,string>={instagram:"Instagram",facebook:"Facebook",x:"X",linkedin:"LinkedIn",youtube:"YouTube",threads:"Threads",whatsapp:"WhatsApp"};
export default function WorkspaceDashboard({initialWorkspaces,guest}:{initialWorkspaces:Workspace[];guest:boolean}) {
 const supabase=useMemo(()=>createClient(),[]);
 const [workspaces,setWorkspaces]=useState(initialWorkspaces);
 const [selected,setSelected]=useState(initialWorkspaces[0]?.platform||"instagram");
 const [history,setHistory]=useState<HistoryItem[]>([]);
 const [topic,setTopic]=useState(""); const [tone,setTone]=useState("Friendly and clear"); const [language,setLanguage]=useState<"en"|"hi">("en");
 const [draft,setDraft]=useState(""); const [draftId,setDraftId]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); const [aiReady,setAiReady]=useState(false); const [checkingAI,setCheckingAI]=useState(true); const [aiReady,setAiReady]=useState(false); const [checkingAI,setCheckingAI]=useState(true);
 const active=workspaces.find(w=>w.platform===selected);
 const activeId=active?.id;
 useEffect(()=>{let alive=true;fetch("/api/generate").then(response=>response.json()).then((data:{configured?:boolean})=>{if(alive)setAiReady(Boolean(data.configured));}).catch(()=>{if(alive)setAiReady(false);}).finally(()=>{if(alive)setCheckingAI(false);});return()=>{alive=false;};},[]);\n useEffect(()=>{let alive=true;fetch("/api/generate").then(response=>response.json()).then((data:{configured?:boolean})=>{if(alive)setAiReady(Boolean(data.configured));}).catch(()=>{if(alive)setAiReady(false);}).finally(()=>{if(alive)setCheckingAI(false);});return()=>{alive=false;};},[]);
 useEffect(()=>{let alive=true;async function load(){if(!activeId)return;const {data}=await supabase.from("generated_content").select("id,workspace_id,tool_key,content,is_saved,created_at").eq("workspace_id",activeId).order("created_at",{ascending:false}).limit(20);if(alive)setHistory(data||[]);}void load();return()=>{alive=false;};},[activeId,supabase]);
 async function generate(){setBusy(true);setMessage("");setDraft("");setDraftId("");try{const response=await fetch("/api/generate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({platform:selected,topic,tone,language,toolKey:"post_caption",brandVoice:active?.brand_voice||""})});const data=await response.json() as {content?:string;id?:string;error?:string};if(!response.ok)throw new Error(data.error||"Generation failed.");setDraft(data.content||"");setDraftId(data.id||"");setMessage("Draft generated and added to your history.");const {data:items}=await supabase.from("generated_content").select("id,workspace_id,tool_key,content,is_saved,created_at").eq("workspace_id",active?.id||"").order("created_at",{ascending:false}).limit(20);setHistory(items||[]);}catch(error){setMessage(error instanceof Error?error.message:"Something went wrong.");}finally{setBusy(false);}}
 async function save(){if(!draftId)return;const {error}=await supabase.from("generated_content").update({content:draft,is_saved:true}).eq("id",draftId);setMessage(error?"Could not save changes.":"Changes saved.");if(!error)setHistory(items=>items.map(item=>item.id===draftId?{...item,content:draft,is_saved:true}:item));}
 async function chooseHistory(item:HistoryItem){setDraft(item.content);setDraftId(item.id);setSelected(workspaces.find(w=>w.id===item.workspace_id)?.platform||selected);}
 async function copy(){try{await navigator.clipboard.writeText(draft);setMessage("Copied to clipboard.");}catch{setMessage("Clipboard access is unavailable in this browser.");}}
 async function updateVoice(value:string){if(!active)return;const {error}=await supabase.from("workspaces").update({brand_voice:value}).eq("id",active.id);if(!error)setWorkspaces(items=>items.map(w=>w.id===active.id?{...w,brand_voice:value}:w));}
 return <div className="workspace-app">
  <section className="dashboard-head"><p className="eyebrow">{guest?"GUEST WORKSPACE":"YOUR WORKSPACE"}</p><h1>Make something worth sharing.</h1><p>Choose a channel, describe your idea and refine the draft.</p></section>
  <div className="workspace-layout">
   <aside className="platform-sidebar"><h2>Workspaces</h2>{workspaces.map(w=><button key={w.id} className={selected===w.platform?"platform-choice active":"platform-choice"} onClick={()=>{setSelected(w.platform);setDraft("");setDraftId("");}}>{labels[w.platform]||w.name}</button>)}</aside>
   <section className="creator-panel"><div className="creator-title"><div><p className="eyebrow">CONTENT STUDIO</p><h2>{labels[selected]||"Social"} post</h2></div><span className="status-chip">Draft workspace</span></div>
    <label className="field-label">What do you want to post about?<textarea value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Describe your idea, product, announcement or topic…" rows={4}/></label>
    <div className="form-row"><label className="field-label">Tone<select value={tone} onChange={e=>setTone(e.target.value)}><option>Friendly and clear</option><option>Professional</option><option>Playful</option><option>Informative</option><option>Confident</option></select></label><label className="field-label">Language<select value={language} onChange={e=>setLanguage(e.target.value as "en"|"hi")}><option value="en">English</option><option value="hi">हिन्दी</option></select></label></div>
    <label className="field-label">Brand voice<textarea rows={2} defaultValue={active?.brand_voice||""} key={active?.id} placeholder="Optional: describe how your brand sounds…" onBlur={e=>void updateVoice(e.target.value)}/></label>
    <button className="primary generate-button" onClick={()=>void generate()} disabled={busy||topic.trim().length<3||!aiReady}>{busy?"Creating draft…":checkingAI?"Checking AI…":aiReady?"Generate draft":"AI provider not configured"}</button>
    {!checkingAI&&!aiReady&&<p className="inline-message" role="status">AI generation is not active yet. The operator must add an AI_API_KEY as a Cloudflare Worker secret.</p>}{!checkingAI&&!aiReady&&<p className="inline-message" role="status">AI generation is not active yet. The operator must add an AI_API_KEY as a Cloudflare Worker secret.</p>}{message&&<p className="inline-message" role="status">{message}</p>}
    {draft!==""&&<section className="draft-editor"><div className="draft-heading"><h3>Your editable draft</h3><span>Unsaved edits stay in this editor</span></div><textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={9}/><div className="draft-actions"><button className="secondary" onClick={()=>void copy()}>Copy</button><button className="primary" onClick={()=>void save()} disabled={!draftId}>Save changes</button></div></section>}
   </section>
  </div>
  <section className="history-section"><div className="history-heading"><h2>Recent history</h2><span>{history.length} recent drafts</span></div>{history.length===0?<p className="muted">Your generated drafts will appear here.</p>:<div className="history-list">{history.map(item=><button className="history-item" key={item.id} onClick={()=>void chooseHistory(item)}><span>{item.content.slice(0,100)}{item.content.length>100?"…":""}</span><small>{item.is_saved?"Saved":"Draft"} · {new Date(item.created_at).toLocaleDateString()}</small></button>)}</div>}</section>
  <p className="dashboard-note">{guest?"Guest usage is limited to 5 generations per 24 hours.":"Account usage is limited to 30 generations per 24 hours."} Social account publishing integrations are not connected.</p>
 </div>;
}
