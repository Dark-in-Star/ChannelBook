export const PLATFORMS = { Facebook:'#16834A', Instagram:'#E87952', Google:'#F28C28', YouTube:'#A16207', LinkedIn:'#0D9488', ShareChat:'#202820' };
export const DAYS = 180; // ends 31 Dec 2026
const row = (id,name,platform,status,objective,daily,cpm,ctr,cvr,aov,er,start,end) => ({id,name,platform,status,objective,daily,cpm,ctr,cvr,aov,er,start,end,budget:status==='Draft'?400000:Math.round(daily*(Math.min(end,209)-start+1)*1.1/10000)*10000});
export const CAMPAIGNS = [
 row('c1','Summer Product Launch','Instagram','Completed','Sales',18000,710,.012,.031,5400,.047,20,120),
 row('c2','Brand Awareness Campaign','YouTube','Active','Awareness',15000,520,.006,.014,4900,.021,0,209),
 row('c3','Lead Generation Q4','LinkedIn','Active','Leads',20000,2600,.008,.062,16000,.018,92,209),
 row('c4','Festive Retargeting','Facebook','Active','Sales',22000,940,.017,.052,6100,.029,130,209),
 row('c5','Website Traffic Growth','Google','Active','Traffic',27000,1200,.034,.028,6900,.012,0,209),
 row('c6','Creator Spotlight','ShareChat','Paused','Engagement',12500,440,.011,.017,3900,.068,60,165),
 row('c7','Brand Search Defence','Google','Active','Sales',12000,1850,.061,.074,5900,.008,0,209),
 row('c8','End of Season Sale','Facebook','Completed','Sales',16000,810,.013,.036,4700,.025,0,95),
 row('c10','Reels Always-On','Instagram','Active','Sales',14500,710,.012,.028,5200,.052,100,209),
 row('c9','New Year Teaser','ShareChat','Draft','Awareness',0,425,.01,.01,3400,.05,999,999),
];
