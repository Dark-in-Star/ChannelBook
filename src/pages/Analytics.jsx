import { useState } from 'react';
import { ResponsiveContainer,BarChart,Bar,Cell,XAxis,YAxis,Tooltip,LabelList } from 'recharts';
import { CAMPAIGNS,PLATFORMS } from '../data/mock';
import { totals,rows,fmt,LABEL,exportCsv } from '../utils/metrics';
import { Panel,Select,Table,Dot } from '../components/ui';
const KEYS=['reach','impr','er','ctr','cvr','spend','cpa','roas'];
export function Platforms({days}){
  const [k,setK]=useState('roas'),[off,setOff]=useState([]);
  const all=Object.keys(PLATFORMS).map(p=>({p,...totals(CAMPAIGNS.filter(c=>c.platform===p),days)})), data=all.filter(d=>!off.includes(d.p));
  return <Panel title="Compare platforms" extra={<Select label="Metric" value={k} onChange={setK} options={KEYS.map(m=>[m,LABEL[m]])}/>}>
    <div className="flex flex-wrap gap-2 mb-4">{all.map(({p})=><button key={p} aria-pressed={!off.includes(p)} onClick={()=>setOff(off.includes(p)?off.filter(x=>x!==p):[...off,p])} className={'border rounded-full px-3 py-1 text-xs font-medium transition-all '+(off.includes(p)?'border-line opacity-40 bg-page':'border-line hover:border-brand bg-white')}><Dot p={p}/></button>)}</div>
    <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0"><div className="min-w-[440px]"><ResponsiveContainer width="100%" height={280}><BarChart data={data} margin={{top:24}}><XAxis dataKey="p" interval={0} tick={{fontSize:12,fill:'#5F685E'}} axisLine={{stroke:'#E5E9E2'}} tickLine={false}/><YAxis hide/><Tooltip formatter={v=>[fmt[k](v),LABEL[k]]}/><Bar dataKey={k} radius={[4,4,0,0]}>{data.map(d=><Cell key={d.p} fill={PLATFORMS[d.p]}/>)}<LabelList dataKey={k} position="top" formatter={fmt[k]} fontSize={12} fill="#202820"/></Bar></BarChart></ResponsiveContainer></div></div>
    <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0"><table className="w-full text-sm whitespace-nowrap mt-5"><thead><tr className="border-b border-ink/15"><th className="text-left p-2.5 text-[11px] uppercase tracking-wider font-semibold text-muted">Platform</th>{KEYS.map(m=><th key={m} className="text-left p-2.5 text-[11px] uppercase tracking-wider font-semibold text-muted">{LABEL[m]}</th>)}</tr></thead><tbody className="divide-y divide-line">{data.map(d=><tr key={d.p} className="hover:bg-page/80 transition-colors"><td className="p-2.5 font-medium"><Dot p={d.p}/></td>{KEYS.map(m=><td key={m} className="p-2.5 text-ink/90">{fmt[m](d[m])}</td>)}</tr>)}</tbody></table></div>
  </Panel>;
}
export function Reports({days}){
  const [p,setP]=useState('All platforms'),[c,setC]=useState('all'),[done,setDone]=useState('');
  const list=CAMPAIGNS.filter(x=>(p==='All platforms'||x.platform===p)&&(c==='all'||x.id===c)), t=totals(list,days), data=rows(days,list);
  const btn='no-print rounded-md px-3 py-1.5 text-sm font-semibold active:scale-[.97] transition-transform ';
  return <Panel title={`Performance report, last ${days} days to 31 Dec 2026`} extra={<div className="flex flex-wrap items-center gap-2 w-full sm:w-auto"><Select label="Platform" value={p} onChange={v=>{setP(v);setC('all')}} options={['All platforms',...Object.keys(PLATFORMS)]}/><Select label="Campaign" value={c} onChange={setC} options={[['all','All campaigns'],...CAMPAIGNS.filter(x=>p==='All platforms'||x.platform===p).map(x=>[x.id,x.name])]}/><button className={btn+'bg-brand hover:bg-brand-dark text-white'} onClick={()=>{exportCsv(data);setDone('CSV exported')}}>Export CSV</button><button className={btn+'bg-accent text-ink'} onClick={()=>window.print()}>Print report</button></div>}>
    <p className="mb-4">{p}: {fmt.spend(t.spend)} spent produced {fmt.conv(t.conv)} conversions and {fmt.revenue(t.revenue)} revenue, a return of {fmt.roas(t.roas)}.</p><Table data={data}/><p role="status" className="text-brand-dark text-sm mt-2">{done}</p>
  </Panel>;
}
