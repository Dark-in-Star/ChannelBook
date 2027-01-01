import { CAMPAIGNS, DAYS } from '../data/mock';
export function day(c,i){
  if(i<c.start||i>c.end) return {spend:0,impr:0,clicks:0,conv:0,revenue:0,eng:0};
  const k=+c.id.slice(1), spend=c.daily*(1+.18*Math.sin(i/6+k)+.08*Math.sin(i*1.7+k)+i*.001);
  const impr=spend/c.cpm*1000, clicks=impr*c.ctr*(1+.1*Math.sin(i/9+k)), conv=clicks*c.cvr;
  return {spend,impr,clicks,conv,revenue:conv*c.aov,eng:impr*c.er};
}
const KEYS=['spend','impr','clicks','conv','revenue','eng'];
const add=(a,b)=>{KEYS.forEach(k=>a[k]=(a[k]||0)+b[k]);return a};
export function totals(list,days,back=0){
  const end=DAYS-back*days, t=add({}, {spend:0,impr:0,clicks:0,conv:0,revenue:0,eng:0}); let reach=0, n=0;
  list.forEach(c=>{const s={};for(let i=end-days;i<end;i++)add(s,day(c,i));add(t,s);if(s.impr){n++;reach+=s.impr/(1.4+days/60)}});
  const d=(a,b)=>b?a/b:0;
  return {...t,reach:reach*(n>1?.82:1),ctr:d(t.clicks,t.impr),cpc:d(t.spend,t.clicks),cpm:d(t.spend,t.impr)*1000,cpa:d(t.spend,t.conv),roas:d(t.revenue,t.spend),cvr:d(t.conv,t.clicks),er:d(t.eng,t.impr)};
}
export const series=(list,days)=>Array.from({length:days},(_,n)=>{
  const i=DAYS-days+n, date=new Date(Date.UTC(2026,11,31-(DAYS-1-i))).toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'});
  const t=list.reduce((a,c)=>add(a,day(c,i)),{});
  return {date,...t,reach:totals(list,1,DAYS-1-i).reach,roas:t.spend?t.revenue/t.spend:0};
});
export const rows=(days,list=CAMPAIGNS)=>list.map(c=>({...c,...totals([c],days)}));
const num=new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1});
const inr=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:0});
const inrPrecise=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2,maximumFractionDigits:2});
export const fmt={reach:v=>num.format(v),impr:v=>num.format(v),clicks:v=>num.format(v),conv:v=>num.format(v),eng:v=>num.format(v),spend:v=>'₹'+num.format(v),revenue:v=>'₹'+num.format(v),cpa:v=>inr.format(v),cpc:v=>inrPrecise.format(v),cpm:v=>inr.format(v),roas:v=>v.toFixed(2)+'x',ctr:v=>(v*100).toFixed(2)+'%',cvr:v=>(v*100).toFixed(2)+'%',er:v=>(v*100).toFixed(2)+'%'};
export const LABEL={reach:'Reach (est.)',impr:'Impressions',clicks:'Clicks',conv:'Conversions',spend:'Ad spend (₹)',revenue:'Revenue (₹)',roas:'ROAS',ctr:'CTR',cvr:'Conversion rate',er:'Engagement rate',cpa:'CPA',cpc:'CPC',cpm:'CPM',eng:'Engagements'};
export function exportCsv(data){
  const cols=['name','platform','status','reach','impr','clicks','conv','spend','revenue','roas'];
  const csv=[cols.join(','),...data.map(r=>cols.map(k=>typeof r[k]==='number'?+r[k].toFixed(2):`"${r[k]}"`).join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='channelbook-india-report.csv';a.click();URL.revokeObjectURL(a.href);
}
