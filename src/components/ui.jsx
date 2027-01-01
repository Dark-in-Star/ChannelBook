import { useState } from 'react';
import { Link } from 'react-router';
import { ResponsiveContainer,AreaChart,Area,XAxis,YAxis,Tooltip,CartesianGrid } from 'recharts';
import { fmt,LABEL } from '../utils/metrics';
import { PLATFORMS } from '../data/mock';
export const Panel=({title,children,extra})=><section className="bg-white border border-line rounded-xl p-4 sm:p-5 mb-4 min-w-0"><div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pb-3 mb-3.5 border-b border-line/80"><h2 className="font-display font-semibold text-base sm:text-[1.05rem] tracking-tight text-ink">{title}</h2>{extra}</div>{children}</section>;
export const Select=({label,value,onChange,options})=><select aria-label={label} value={value} onChange={e=>onChange(e.target.value)} className="no-print border border-line hover:border-field rounded-md bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-ink transition-colors max-w-full cursor-pointer">{options.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select>;
const W={fill:'#fff'};
// Official brand colours (ShareChat is approximate)
const BRAND={Facebook:'#0866FF',Instagram:'#E4405F',Google:'#4285F4',YouTube:'#FF0000',LinkedIn:'#0A66C2',ShareChat:'#FF9F1C'};
const ICONS={
  Facebook:<><rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor"/><path {...W} d="M13.5 22v-8h2.3l.4-2.8h-2.7V9.6c0-.8.3-1.4 1.4-1.4h1.4V5.7c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2H8.4V14h2.3v8z"/></>,
  Instagram:<><defs><linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75"/><stop offset=".3" stopColor="#FA7E1E"/><stop offset=".55" stopColor="#D62976"/><stop offset=".8" stopColor="#962FBF"/><stop offset="1" stopColor="#4F5BD5"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-grad)"/><g fill="none" stroke="#fff" strokeWidth="1.8"><rect x="5.5" y="5.5" width="13" height="13" rx="3.8"/><circle cx="12" cy="12" r="3.1"/></g><circle cx="16" cy="8" r=".9" fill="#fff"/></>,
  Google:<g fill="none" strokeWidth="3"><path stroke="#4285F4" d="M12.5 12h8a8.5 8.5 0 0 1-2.49 6.01"/><path stroke="#34A853" d="M18.01 18.01A8.5 8.5 0 0 1 4.64 16.25"/><path stroke="#FBBC05" d="M4.64 16.25A8.5 8.5 0 0 1 4.64 7.75"/><path stroke="#EA4335" d="M4.64 7.75A8.5 8.5 0 0 1 18.01 5.99"/></g>,
  YouTube:<><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="currentColor"/><path {...W} d="M10 8.6 15.8 12 10 15.4z"/></>,
  LinkedIn:<><rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor"/><g {...W}><rect x="6" y="10" width="2.6" height="8"/><circle cx="7.3" cy="6.9" r="1.5"/><path d="M11 10h2.5v1.2c.4-.7 1.3-1.4 2.7-1.4 2.6 0 3.1 1.7 3.1 3.9V18h-2.6v-3.8c0-.9 0-2.1-1.3-2.1s-1.5 1-1.5 2V18H11z"/></g></>,
  ShareChat:<><path fill="currentColor" d="M4 3.5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9.5L5 21.5v-4H4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2z"/><g {...W}><circle cx="8" cy="10.5" r="1.3"/><circle cx="12" cy="10.5" r="1.3"/><circle cx="16" cy="10.5" r="1.3"/></g></>,
};
export const PIcon=({p,className='size-4'})=><svg viewBox="0 0 24 24" className={className+' shrink-0'} style={{color:BRAND[p]}} aria-hidden="true">{ICONS[p]}</svg>;
export const Dot=({p})=><span className="inline-flex items-center gap-1.5"><PIcon p={p}/>{p}</span>;
export function Trend({data,k,color='#16834A',height=260}){
  return <ResponsiveContainer width="100%" height={height}><AreaChart data={data}><CartesianGrid stroke="#E5E9E2" vertical={false}/><XAxis dataKey="date" minTickGap={32} tick={{fontSize:12,fill:'#5F685E'}}/><YAxis width={58} tickFormatter={fmt[k]} tick={{fontSize:11,fill:'#5F685E'}}/><Tooltip formatter={v=>[fmt[k](v),LABEL[k]]}/><Area dataKey={k} stroke={color} strokeWidth={2} fill={color} fillOpacity={.08}/></AreaChart></ResponsiveContainer>;
}
export function Table({data,cols=['reach','impr','clicks','conv','spend','roas']}){
  const [sort,setSort]=useState(['spend',-1]);
  const sorted=[...data].sort((a,b)=>(a[sort[0]]>b[sort[0]]?1:-1)*sort[1]);
  const Th=({k,children})=><th aria-sort={sort[0]===k?(sort[1]>0?'ascending':'descending'):'none'} className="py-2.5 px-2.5 text-left text-[11px] uppercase tracking-wider font-semibold text-muted"><button onClick={()=>setSort([k,sort[0]===k?-sort[1]:-1])} className="hover:text-ink transition-colors">{children}{sort[0]===k?(sort[1]>0?' ↑':' ↓'):''}</button></th>;
  if(!data.length) return <p className="text-muted py-6">No campaigns match. Clear the search or choose another filter.</p>;
  return <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0"><table className="w-full text-sm whitespace-nowrap"><thead><tr className="border-b border-ink/15"><Th k="name">Campaign</Th><Th k="platform">Platform</Th><Th k="status">Status</Th>{cols.map(k=><Th key={k} k={k}>{LABEL[k]}</Th>)}</tr></thead><tbody className="divide-y divide-line">{sorted.map(r=><tr key={r.id} className="hover:bg-page/80 transition-colors"><td className="py-3 px-2.5 font-medium"><Link className="text-ink hover:text-brand-dark underline-offset-2 hover:underline" to={'/campaigns/'+r.id}>{r.name}</Link></td><td className="px-2.5"><Dot p={r.platform}/></td><td className="px-2.5"><span className={'inline-block rounded-full text-xs font-medium px-2.5 py-0.5 '+(r.status==='Active'?'bg-brand-soft text-brand-dark':r.status==='Paused'?'bg-accent-soft text-accent-text':'bg-page text-muted')}>{r.status}</span></td>{cols.map(k=><td key={k} className="px-2.5 text-ink/90">{r.impr?fmt[k](r[k]):'–'}</td>)}</tr>)}</tbody></table></div>;
}
