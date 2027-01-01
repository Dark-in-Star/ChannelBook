import { useState } from 'react';
import { useParams,Link,useNavigate } from 'react-router';
import { removeCampaign } from '../data/store';
import { CAMPAIGNS,PLATFORMS } from '../data/mock';
import { rows,series,totals,fmt,LABEL } from '../utils/metrics';
import { Panel,Table,Select,Trend,Dot } from '../components/ui';
const Stats=({t,keys})=><dl className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 divide-y sm:divide-y-0 divide-line sm:gap-y-4 gap-x-4">{keys.map(k=><div key={k} className="pt-2.5 sm:pt-0 sm:border-l sm:first:border-l-0 sm:border-line sm:pl-4 sm:first:pl-0"><dt className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-1">{LABEL[k]}</dt><dd className="text-lg sm:text-xl font-semibold tracking-tight text-ink">{fmt[k](t[k])}</dd></div>)}</dl>;
export default function Campaigns({days}){
  const [q,setQ]=useState(''),[p,setP]=useState('All platforms'),[s,setS]=useState('All statuses');
  const list=CAMPAIGNS.filter(c=>c.name.toLowerCase().includes(q.toLowerCase())&&(p==='All platforms'||c.platform===p)&&(s==='All statuses'||c.status===s));
  return <><Panel title="Filtered performance"><Stats t={totals(list,days)} keys={['spend','revenue','conv','cpa','roas']}/></Panel>
    <Panel title="Campaigns" extra={<div className="flex flex-wrap items-center gap-2 w-full sm:w-auto"><input aria-label="Search campaigns" placeholder="Search campaigns…" value={q} onChange={e=>setQ(e.target.value)} className="border border-line hover:border-field focus:border-brand rounded-md px-3 py-1.5 text-sm w-full sm:w-52 bg-white outline-none transition-colors"/><Select label="Platform" value={p} onChange={setP} options={['All platforms',...Object.keys(PLATFORMS)]}/><Select label="Status" value={s} onChange={setS} options={['All statuses','Active','Paused','Completed','Draft']}/></div>}><Table data={rows(days,list)}/></Panel></>;
}
const longDate=s=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
function CustomDetail({c,onDelete}){
  const f=c.custom, list=v=>v&&v.length?v.join(', '):'–';
  const items=[
    ['Ad account',f.account],
    ['Budget',`₹${c.budget.toLocaleString('en-IN')} ${c.budgetType==='Lifetime'?'lifetime':'per day'} + 18% GST`],
    ['Schedule',`${longDate(f.start)} to ${f.end?longDate(f.end):'ongoing'} (IST)`],
    ['Bid strategy',f.bid+(f.target?` · ${f.target}`:'')],
    ['Locations',list(f.locations)],
    ['Audience',`${f.gender==='All'?'All genders':f.gender}, ${f.ageMin}–${f.ageMax===65?'65+':f.ageMax}`],
    ['Languages',list(f.languages)],
    ['Placements',f.autoPlace?'Automatic':list(f.placements)],
    ['Ad format',f.format+(f.cta?` · ${f.cta}`:'')],
    ['Destination',f.url],
  ];
  return <><Link to="/campaigns" className="text-brand-dark text-sm underline">Back to campaigns</Link>
    <Panel title={c.name} extra={<Dot p={c.platform}/>}>
      <p className="text-muted mb-4">{c.objective} · Draft · Created {new Date(f.createdAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</p>
      <p className="rounded-md bg-accent-soft text-accent-text text-sm px-3 py-2 mb-4">Saved as a draft. {f.account?.startsWith('Sample Client (')?<>It will start delivering once a {c.platform} ad account is <Link to="/connections" className="underline">connected</Link> and the campaign is published.</>:<>Review the setup, then publish it to {c.platform} when you're ready.</>}</p>
      <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">{items.map(([k,v])=><div key={k}><dt className="text-muted">{k}</dt><dd className="font-medium break-words">{v}</dd></div>)}</dl>
      <button onClick={onDelete} className="mt-5 rounded-md border border-line px-3 py-1.5 text-sm text-bad hover:bg-red-50">Delete draft</button>
    </Panel></>;
}
export function Detail({days}){
  const c=CAMPAIGNS.find(x=>x.id===useParams().id), [k,setK]=useState('conv'), navigate=useNavigate();
  if(c?.custom) return <CustomDetail c={c} onDelete={()=>{removeCampaign(c.id);navigate('/campaigns')}}/>;
  if(!c) return <p>Campaign not found. <Link to="/campaigns" className="underline">Back to campaigns</Link></p>;
  const t=totals([c],days), date=i=>new Date(Date.UTC(2026,11,31-179+i)).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  return <><Link to="/campaigns" className="text-brand-dark text-sm underline">Back to campaigns</Link>
    <Panel title={c.name} extra={<Dot p={c.platform}/>}><p className="text-muted mb-4">{c.objective} · {c.status} · Budget ₹{c.budget.toLocaleString('en-IN')} · {c.status==='Draft'?'Not scheduled':`${date(c.start)} to ${c.end>179?'ongoing':date(c.end)}`}</p>{c.status==='Draft'?<p>This draft has no performance data yet.</p>:<Stats t={t} keys={['reach','impr','clicks','ctr','cpc','cpm','conv','cpa','spend','roas']}/>}</Panel>
    {c.status!=='Draft'&&<Panel title="Performance over time" extra={<Select label="Metric" value={k} onChange={setK} options={['conv','clicks','impr','spend','revenue','roas'].map(m=>[m,LABEL[m]])}/>}><Trend data={series([c],days)} k={k}/></Panel>}</>;
}
