import { useEffect,useRef,useState } from 'react';
import { motion,animate,useReducedMotion } from 'motion/react';
import { CAMPAIGNS,PLATFORMS } from '../data/mock';
import { totals,series,rows,fmt,LABEL } from '../utils/metrics';
import { Panel,Trend,Table,Dot } from '../components/ui';
function Count({value,k}){
  const ref=useRef(), from=useRef(0), still=useReducedMotion();
  useEffect(()=>{const c=animate(from.current,value,{duration:still?0:.5,onUpdate:v=>{from.current=v;ref.current.textContent=fmt[k](v)}});return()=>c.stop()},[value,k,still]);
  return <span ref={ref}/>;
}
const Spark=({v})=>{const max=Math.max(...v)||1;return <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="w-full h-6" aria-hidden="true"><polyline fill="none" stroke="#16834A" strokeWidth="1.5" points={v.map((y,i)=>`${i/(v.length-1)*100},${22-y/max*20}`).join(' ')}/></svg>};
export default function Overview({days}){
  const [k,setK]=useState('reach');
  const now=totals(CAMPAIGNS,days), prev=totals(CAMPAIGNS,days,1), data=series(CAMPAIGNS,days);
  const share=Object.keys(PLATFORMS).map(p=>({p,...totals(CAMPAIGNS.filter(c=>c.platform===p),days)}));
  return <>
    <section className="bg-white border border-line rounded-xl mb-4 overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 divide-x divide-y xl:divide-y-0 divide-line">{['reach','impr','clicks','conv','spend','roas'].map(m=>{const ch=prev[m]?(now[m]/prev[m]-1)*100:0;const active=k===m;return <button key={m} onClick={()=>setK(m)} aria-pressed={active} className={'relative text-left p-3.5 sm:p-4 transition-colors min-w-0 '+(active?'bg-brand-soft/45':'hover:bg-page/70')}>{active&&<motion.span layoutId="kpi-active-bar" transition={{type:'spring',stiffness:420,damping:34}} className="absolute bottom-0 left-0 right-0 h-[3px] bg-brand"/>}<div className="text-[11px] uppercase tracking-wider font-semibold text-muted truncate mb-1">{LABEL[m]}</div><div className="text-xl sm:text-2xl font-semibold tracking-tight text-ink truncate"><Count value={now[m]} k={m}/></div><div className={'text-xs font-medium mt-0.5 mb-2 '+(m==='spend'?'text-accent-text':ch>=0?'text-brand-dark':'text-bad')}>{ch>=0?'▲':'▼'} {Math.abs(ch).toFixed(1)}%</div><Spark v={data.map(d=>d[m])}/></button>})}</div>
      <div className="p-4 sm:p-5 border-t border-line"><div className="flex items-baseline justify-between gap-2 mb-3"><h2 className="font-display font-semibold text-base sm:text-lg text-ink">{LABEL[k]} by day</h2><span className="text-[11px] uppercase tracking-wider font-semibold text-muted">Last {days} days</span></div><Trend data={data} k={k} color={k==='spend'?'#F28C28':'#16834A'}/></div>
    </section>
    <Panel title="Where the money goes, and where it comes back" extra={<span className="text-xs text-muted flex items-center gap-3"><span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-accent"/>Spend</span><span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-brand"/>Revenue</span></span>}>
      <div className="divide-y divide-line">{share.map(s=><div key={s.p} className="grid grid-cols-[1fr_auto] sm:grid-cols-[7.5rem_1fr_3.5rem] items-center gap-x-3 gap-y-2 py-2.5 text-sm"><Dot p={s.p}/><b className="text-right text-brand-dark sm:order-last">{fmt.roas(s.roas)}</b><div className="col-span-2 sm:col-span-1 space-y-1">{[['spend','bg-accent'],['revenue','bg-brand']].map(([m,c])=>{const pct=s[m]/(now[m]||1)*100;return <div key={m} className="flex items-center gap-2"><div className="flex-1 bg-page rounded-sm"><div className={'h-2 rounded-sm transition-all duration-500 '+c} style={{width:pct+'%'}}/></div><span className="w-9 text-right text-xs text-muted">{pct.toFixed(0)}%</span></div>})}</div></div>)}</div>
    </Panel>
    <div className="grid lg:grid-cols-2 gap-x-4"><Panel title="Conversions"><Trend data={data} k="conv" height={200}/></Panel><Panel title="Ad spend"><Trend data={data} k="spend" color="#F28C28" height={200}/></Panel></div>
    <Panel title="Top campaigns by spend"><Table data={rows(days).sort((a,b)=>b.spend-a.spend).slice(0,5)}/></Panel>
  </>;
}
