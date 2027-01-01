import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Info } from 'lucide-react';
import { PLATFORMS } from '../data/mock';
import { addCampaign, CONNECTIONS } from '../data/store';
import { connectorFor } from '../data/connectors';
import { Link } from 'react-router';
import { Dot } from './ui';

// Fields mirror what each ad platform asks for when you set up a campaign.
const fam = p => ({ Facebook:'meta', Instagram:'meta', Google:'google', YouTube:'youtube', LinkedIn:'linkedin', ShareChat:'sharechat' })[p];
const GTAG = ['Google tag conversion ID', /^AW-\d{6,12}$/, 'Format AW-123456789 (Google Ads → Goals → Conversions)'];
const CFG = {
  meta: {
    objectives:['Awareness','Traffic','Engagement','Leads','App promotion','Sales'],
    budgetTypes:['Daily','Lifetime'],
    bids:[['Highest volume'],['Cost per result goal','Cost per result goal (₹)'],['ROAS goal','Minimum ROAS (e.g. 2.5)'],['Bid cap','Bid cap (₹)']],
    placeLabel:'Placements', auto:'Advantage+ placements (recommended)',
    placements:['Facebook Feed','Instagram Feed','Stories','Reels','Marketplace','Messenger','Audience Network'],
    formats:['Single image or video','Carousel','Collection'],
    targeting:['Detailed targeting', false, 'Optional. One per line, e.g. Online shopping, Cricket, Bollywood.'],
    ctas:['Shop now','Learn more','Sign up','Book now','Contact us','Send WhatsApp message','Get offer','Download'],
    text:{ primary:['Primary text',125], headline:['Headline',40] },
    media:'1080×1080 (1:1) for Feed, 1080×1920 (9:16) for Stories and Reels. JPG, PNG or MP4.',
    leadForm:'Instant form', tag:['Meta Pixel / dataset ID', /^\d{15,16}$/, '15–16 digit ID from Events Manager'], medium:'paid_social',
  },
  google: {
    objectives:['Sales','Leads','Website traffic','App promotion','Awareness and consideration','Local store visits'],
    budgetTypes:['Daily'],
    bids:[['Maximise conversions'],['Maximise conversion value'],['Target CPA','Target CPA (₹)'],['Target ROAS','Target ROAS (%)'],['Maximise clicks'],['Manual CPC','Max. CPC bid (₹)']],
    placeLabel:'Networks', placements:['Google Search','Search partners','Display Network'],
    formats:['Responsive search ad'],
    targeting:['Keywords', true, 'One per line. Use "quotes" for phrase match and [brackets] for exact match.'],
    tag:GTAG, medium:'cpc',
  },
  youtube: {
    objectives:['Awareness and consideration','Sales','Leads','Website traffic'],
    budgetTypes:['Daily','Lifetime'],
    bids:[['Target CPM','Target CPM (₹)'],['Maximum CPV','Max. cost per view (₹)'],['Maximise conversions'],['Target CPA','Target CPA (₹)']],
    placeLabel:'Networks', placements:['YouTube videos','YouTube Shorts','Google video partners'],
    formats:['Skippable in-stream','Non-skippable in-stream (15s)','In-feed video','Bumper (6s)','Shorts'],
    targeting:['Topics and interests', false, 'Optional. One per line, e.g. Cooking, Personal finance, Cricket.'],
    ctas:['Shop now','Learn more','Sign up','Book now','Get quote','Contact us','Download'],
    tag:GTAG, medium:'video',
  },
  linkedin: {
    objectives:['Brand awareness','Website visits','Engagement','Video views','Lead generation','Website conversions','Job applicants'],
    budgetTypes:['Daily','Lifetime'],
    bids:[['Maximum delivery'],['Cost cap','Cost cap (₹)'],['Manual bidding','Max. bid (₹)']],
    placeLabel:'Placements', placements:['LinkedIn feed','LinkedIn Audience Network'],
    formats:['Single image','Video','Carousel','Document','Text ad'],
    targeting:['Job titles, industries, company size', false, 'Optional. One per line, e.g. Marketing Manager, IT Services, 51–200 employees.'],
    ctas:['Learn more','Apply','Download','Register','Sign up','Request demo','Subscribe'],
    text:{ primary:['Introductory text',150], headline:['Headline',70] },
    media:'1200×627 (1.91:1) or 1080×1080 (1:1). JPG, PNG or MP4.',
    leadForm:'Lead Gen Form', tag:['LinkedIn Insight Tag partner ID', /^\d{5,9}$/, 'Numeric partner ID from Campaign Manager'], medium:'paid_social',
  },
  sharechat: {
    objectives:['Awareness','Traffic','App installs','Engagement'],
    budgetTypes:['Daily'],
    bids:[['Lowest cost'],['Target CPM','Target CPM (₹)'],['Target CPC','Target CPC (₹)']],
    placeLabel:'Placements', placements:['ShareChat feed','Moj feed'],
    formats:['Video','Image'],
    targeting:['Interests', false, 'Optional. One per line, e.g. Devotional, Comedy, Cricket.'],
    ctas:['Install now','Shop now','Learn more','Sign up'],
    text:{ primary:['Ad text',100], headline:['Headline',40] },
    media:'1080×1920 (9:16) vertical video or image works best. JPG, PNG or MP4.',
    medium:'paid_social',
  },
};
const META_SPECIAL = ['Financial products and services','Employment','Housing','Social issues, elections or politics'];
const LOCATIONS = ['All India','Delhi NCR','Mumbai','Bengaluru','Hyderabad','Chennai','Kolkata','Pune','Ahmedabad','Jaipur','Lucknow','Chandigarh','Kochi','Indore','Surat'];
const LANGS = ['English','Hindi','Bengali','Marathi','Telugu','Tamil','Gujarati','Kannada','Malayalam','Punjabi','Odia'];
const AGES = Array.from({ length:48 }, (_, i) => i + 18);
const SAMPLE_ACCOUNT = 'Sample Client (INR · Asia/Kolkata)';
const accountsFor = p => { const conn = CONNECTIONS[connectorFor(p)?.id]; return conn?.accounts?.length ? conn.accounts.map(a => `${a.name} (${a.id})`) : [SAMPLE_ACCOUNT]; };
const STEPS = ['Campaign','Budget & schedule','Audience & placements','Ad & tracking'];
const GST = .18;

const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
const isUrl = v => { try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const flags = f => ({ lead:/lead/i.test(f.objective), app:/app/i.test(f.objective), conv:/sales|conversion/i.test(f.objective) });

function blank(platform = 'Facebook', keep = {}) {
  const c = CFG[fam(platform)], t = new Date(); t.setDate(t.getDate() + 1);
  return { name:'', amount:'', start:iso(t), end:'', locations:['All India'], ageMin:18, ageMax:65, gender:'All', languages:['English','Hindi'], ...keep,
    platform, account:accountsFor(platform)[0], objective:'', special:[], budgetType:c.budgetTypes[0], bid:c.bids[0][0], target:'', targeting:'', autoPlace:!!c.auto, placements:c.placements.slice(0, 2),
    format:c.formats[0], leadMethod:c.leadForm || 'Website', primary:'', headline:'', headlines:'', descriptions:'', path1:'', path2:'', url:'', media:'', videoUrl:'', cta:c.ctas?.[0] || '', tag:'', utm:true };
}

function validate(f, step, today) {
  const fm = fam(f.platform), c = CFG[fm], e = {}, { app, conv } = flags(f);
  if (step === 0) {
    if (!f.objective) e.objective = 'Choose what you want this campaign to achieve.';
    if (!f.name.trim()) e.name = 'Give the campaign a name.'; else if (f.name.length > 100) e.name = 'Keep the name under 100 characters.';
  }
  if (step === 1) {
    const a = +f.amount;
    if (!f.amount || !(a > 0)) e.amount = 'Enter a budget in rupees.'; else if (a < 100) e.amount = 'Enter at least ₹100.';
    if (!f.start) e.start = 'Pick a start date.'; else if (f.start < today) e.start = "Start date can't be in the past.";
    if (f.budgetType === 'Lifetime' && !f.end) e.end = 'A lifetime budget needs an end date.';
    else if (f.end && f.start && f.end <= f.start) e.end = 'End date must be after the start date.';
    const b = c.bids.find(x => x[0] === f.bid);
    if (b?.[1] && !(+f.target > 0)) e.target = 'Enter a value for ' + b[0] + '.';
  }
  if (step === 2) {
    if (!f.locations.length) e.locations = 'Choose at least one location.';
    if (+f.ageMin > +f.ageMax) e.age = 'Minimum age must be below the maximum age.';
    if (!f.languages.length) e.languages = 'Choose at least one language.';
    if (c.targeting[1] && !lines(f.targeting).length) e.targeting = 'Add at least one keyword.';
    if (!f.autoPlace && !f.placements.length) e.placements = 'Choose at least one placement.';
  }
  if (step === 3) {
    if (fm === 'google') {
      const h = lines(f.headlines), d = lines(f.descriptions);
      if (h.length < 3 || h.length > 15) e.headlines = 'Add 3 to 15 headlines, one per line.'; else if (h.some(x => x.length > 30)) e.headlines = 'Each headline must be 30 characters or fewer.';
      if (d.length < 2 || d.length > 4) e.descriptions = 'Add 2 to 4 descriptions, one per line.'; else if (d.some(x => x.length > 90)) e.descriptions = 'Each description must be 90 characters or fewer.';
      if (f.path1.length > 15 || f.path2.length > 15) e.path = 'Each path must be 15 characters or fewer.';
    } else if (fm === 'youtube') {
      if (!/^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be)\/\S+/.test(f.videoUrl.trim())) e.videoUrl = 'Paste a YouTube video link. The video must be uploaded to YouTube first.';
      if (!f.headline.trim()) e.headline = 'Add a call-to-action headline.'; else if (f.headline.length > 15) e.headline = 'Call-to-action headlines are 15 characters max.';
    } else {
      if (!f.primary.trim()) e.primary = 'Add the main ad text.';
      if (!f.headline.trim()) e.headline = 'Add a headline.';
      if (!(fm === 'linkedin' && f.format === 'Text ad') && !f.media) e.media = 'Upload an image or video.';
    }
    if (!isUrl(f.url.trim())) e.url = 'Enter a full link starting with https://';
    else if (app && !/play\.google\.com|apps\.apple\.com/.test(f.url)) e.url = 'Use your Google Play or App Store link.';
    if (c.tag) {
      if (conv && !f.tag.trim()) e.tag = 'Conversion campaigns need tracking installed so the platform can optimise for sales.';
      else if (f.tag.trim() && !c.tag[1].test(f.tag.trim())) e.tag = c.tag[2];
    }
  }
  return e;
}

const inputCls = err => 'w-full border rounded-md px-3 py-2 text-sm bg-white ' + (err ? 'border-bad' : 'border-field');
const Field = ({ label, id, hint, error, extra, children }) => <div>
  <div className="flex justify-between gap-2 mb-1"><label htmlFor={id} className="text-sm font-medium">{label}</label>{extra}</div>
  {children}
  {error ? <p className="text-xs text-bad mt-1">{error}</p> : hint && <p className="text-xs text-muted mt-1">{hint}</p>}
</div>;
const Group = ({ label, hint, error, children }) => <fieldset><legend className="text-sm font-medium mb-1.5">{label}</legend>{children}{error ? <p className="text-xs text-bad mt-1">{error}</p> : hint && <p className="text-xs text-muted mt-1">{hint}</p>}</fieldset>;
const Chip = ({ on, onClick, children }) => <button type="button" aria-pressed={on} onClick={onClick} className={'rounded-full border px-3 py-1 text-sm transition-colors ' + (on ? 'bg-brand text-white border-brand' : 'bg-white border-line hover:bg-brand-soft')}>{children}</button>;
const Count = ({ v, max, hard }) => { const n = v.length, over = n > max; return <span className={'text-xs ' + (over ? (hard ? 'text-bad' : 'text-accent-text') : 'text-muted')}>{n}/{max}{hard ? '' : ' recommended'}</span>; };
const Check_ = ({ on, onChange, children }) => <label className="flex items-start gap-2 text-sm py-0.5"><input type="checkbox" checked={on} onChange={onChange} className="mt-0.5 accent-[#16834A]"/>{children}</label>;

export default function CreateCampaign({ open, onClose, onCreated }) {
  const [f, setF] = useState(() => blank()), [step, setStep] = useState(0), [tried, setTried] = useState(false);
  const box = useRef(), today = iso(new Date());
  const fm = fam(f.platform), c = CFG[fm], { lead, app } = flags(f);
  const errs = tried ? validate(f, step, today) : {};
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const bind = k => ({ id:'cc-' + k, value:f[k], onChange:e => set(k, e.target.value) });
  const toggle = (k, v) => setF(x => ({ ...x, [k]: x[k].includes(v) ? x[k].filter(y => y !== v) : [...x[k], v] }));

  useEffect(() => {
    if (!open) return;
    setF(blank()); setStep(0); setTried(false);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const esc = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc); setTimeout(() => box.current?.focus(), 0);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', esc); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { box.current?.scrollTo?.(0, 0); }, [step]);

  const next = () => {
    if (Object.keys(validate(f, step, today)).length) { setTried(true); return; }
    setTried(false);
    if (step < STEPS.length - 1) { setStep(step + 1); return; }
    const amt = +f.amount, id = 'u' + Date.now();
    addCampaign({ id, custom:{ ...f, createdAt:new Date().toISOString() }, name:f.name.trim(), platform:f.platform, objective:f.objective, status:'Draft',
      budgetType:f.budgetType, budget:amt, daily:f.budgetType === 'Daily' ? amt : 0, cpm:1, ctr:0, cvr:0, aov:0, er:0, start:999, end:999 });
    onCreated(id);
  };

  const pickPlatform = p => setF(x => blank(p, { name:x.name, amount:x.amount, start:x.start, end:x.end, locations:x.locations, ageMin:x.ageMin, ageMax:x.ageMax, gender:x.gender, languages:x.languages }));
  const pickLocation = l => setF(x => ({ ...x, locations: l === 'All India' ? (x.locations.includes(l) ? [] : [l]) : (x.locations.includes(l) ? x.locations.filter(y => y !== l) : [...x.locations.filter(y => y !== 'All India'), l]) }));
  const bid = c.bids.find(b => b[0] === f.bid) || c.bids[0];
  const amt = +f.amount || 0;
  const src = f.platform.toLowerCase();
  const utmUrl = f.url ? f.url.trim() + (f.url.includes('?') ? '&' : '?') + `utm_source=${src}&utm_medium=${c.medium}&utm_campaign=${slug(f.name) || 'campaign'}` : '';
  const urlLabel = app ? 'App store link' : lead && c.leadForm && f.leadMethod !== 'Website' ? 'Privacy policy URL' : fm === 'google' || fm === 'youtube' ? 'Final URL' : 'Website URL';

  const body = [
    // Step 1: campaign
    <div key="0" className="space-y-5">
      <Group label="Platform">
        <div role="radiogroup" className="grid grid-cols-2 sm:grid-cols-3 gap-2">{Object.keys(PLATFORMS).map(p =>
          <button type="button" role="radio" aria-checked={f.platform === p} key={p} onClick={() => pickPlatform(p)} className={'rounded-md border px-3 py-2 text-left text-sm font-medium transition-colors ' + (f.platform === p ? 'border-brand bg-brand-soft' : 'border-line hover:bg-page')}><Dot p={p}/></button>)}
        </div>
        {fm === 'youtube' && <p className="text-xs text-muted mt-1">YouTube campaigns are created as Video campaigns inside Google Ads.</p>}
      </Group>
      <Group label="Campaign objective" error={errs.objective}>
        <div role="radiogroup" className="grid sm:grid-cols-2 gap-2">{c.objectives.map(o =>
          <button type="button" role="radio" aria-checked={f.objective === o} key={o} onClick={() => set('objective', o)} className={'flex items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition-colors ' + (f.objective === o ? 'border-brand bg-brand-soft font-medium' : 'border-line hover:bg-page')}>{o}{f.objective === o && <Check size={16} className="text-brand-dark"/>}</button>)}
        </div>
      </Group>
      <Field label="Campaign name" id="cc-name" error={errs.name} hint="Tip: include season, platform and goal, e.g. Diwali Sale 2027 · Meta · Sales" extra={<Count v={f.name} max={100} hard/>}>
        <input {...bind('name')} className={inputCls(errs.name)} placeholder="e.g. Diwali Sale 2027 · Meta · Sales"/>
      </Field>
      <Field label="Ad account" id="cc-account" hint={f.account === SAMPLE_ACCOUNT ? <>No {connectorFor(f.platform)?.name} account connected yet. <Link to="/connections" onClick={onClose} className="text-brand-dark underline">Connect one</Link> to publish this campaign.</> : 'Currency and time zone are set on the ad account and can\'t be changed per campaign.'}>
        <select {...bind('account')} className={inputCls()}>{accountsFor(f.platform).map(a => <option key={a}>{a}</option>)}</select>
      </Field>
      {fm === 'meta' && <Group label="Special ad categories" hint="Declare if your ad is about any of these. Meta limits targeting for them, and political ads in India also need ad authorisation.">
        {META_SPECIAL.map(s => <Check_ key={s} on={f.special.includes(s)} onChange={() => toggle('special', s)}>{s}</Check_>)}
      </Group>}
    </div>,

    // Step 2: budget & schedule
    <div key="1" className="space-y-5">
      {c.budgetTypes.length > 1 ? <Group label="Budget type">
        <div className="inline-flex rounded-md border border-line p-0.5">{c.budgetTypes.map(t => <button type="button" key={t} aria-pressed={f.budgetType === t} onClick={() => set('budgetType', t)} className={'rounded px-4 py-1.5 text-sm ' + (f.budgetType === t ? 'bg-brand text-white' : 'hover:bg-page')}>{t}</button>)}</div>
      </Group> : <p className="text-sm"><b>Daily budget</b>{fm === 'google' && <span className="block text-xs text-muted mt-1">Google Ads uses an average daily budget. It may spend up to 2× on busy days, but never more than 30.4× the daily amount in a month.</span>}</p>}
      <Field label={f.budgetType === 'Lifetime' ? 'Lifetime budget' : 'Daily budget'} id="cc-amount" error={errs.amount}
        hint={amt > 0 ? (f.budgetType === 'Lifetime' ? `${inr(amt)} + 18% GST ≈ ${inr(amt * (1 + GST))} in total` : `${inr(amt)} + 18% GST ≈ ${inr(amt * (1 + GST))} per day · about ${inr(amt * 30.4)} a month before GST`) : 'Amount before GST. Platforms add 18% GST to ad spend on Indian accounts.'}>
        <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">₹</span><input {...bind('amount')} type="number" min="100" step="100" inputMode="numeric" className={inputCls(errs.amount) + ' pl-7'} placeholder="5,000"/></div>
      </Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Start date" id="cc-start" error={errs.start}><input {...bind('start')} type="date" min={today} className={inputCls(errs.start)}/></Field>
        <Field label={f.budgetType === 'Lifetime' ? 'End date' : 'End date (optional)'} id="cc-end" error={errs.end} hint={f.budgetType === 'Lifetime' ? '' : 'Leave empty to run continuously.'}><input {...bind('end')} type="date" min={f.start || today} className={inputCls(errs.end)}/></Field>
      </div>
      <p className="text-xs text-muted -mt-3">Time zone: Asia/Kolkata (IST, UTC+5:30)</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Bid strategy" id="cc-bid"><select {...bind('bid')} onChange={e => setF(x => ({ ...x, bid:e.target.value, target:'' }))} className={inputCls()}>{c.bids.map(b => <option key={b[0]}>{b[0]}</option>)}</select></Field>
        {bid[1] && <Field label={bid[1]} id="cc-target" error={errs.target}><input {...bind('target')} type="number" min="0" step="any" className={inputCls(errs.target)}/></Field>}
      </div>
    </div>,

    // Step 3: audience & placements
    <div key="2" className="space-y-5">
      <Group label="Locations" error={errs.locations} hint="People living in or recently in these places.">
        <div className="flex flex-wrap gap-2">{LOCATIONS.map(l => <Chip key={l} on={f.locations.includes(l)} onClick={() => pickLocation(l)}>{l}</Chip>)}</div>
      </Group>
      <div className="grid sm:grid-cols-2 gap-4">
        <Group label="Age" error={errs.age}>
          <div className="flex items-center gap-2"><select aria-label="Minimum age" value={f.ageMin} onChange={e => set('ageMin', +e.target.value)} className={inputCls(errs.age)}>{AGES.map(a => <option key={a}>{a}</option>)}</select><span className="text-muted">to</span><select aria-label="Maximum age" value={f.ageMax} onChange={e => set('ageMax', +e.target.value)} className={inputCls(errs.age)}>{AGES.map(a => <option key={a} value={a}>{a === 65 ? '65+' : a}</option>)}</select></div>
        </Group>
        <Group label="Gender">
          <div className="inline-flex rounded-md border border-line p-0.5">{['All','Men','Women'].map(g => <button type="button" key={g} aria-pressed={f.gender === g} onClick={() => set('gender', g)} className={'rounded px-4 py-1.5 text-sm ' + (f.gender === g ? 'bg-brand text-white' : 'hover:bg-page')}>{g}</button>)}</div>
        </Group>
      </div>
      <Group label="Languages" error={errs.languages}>
        <div className="flex flex-wrap gap-2">{LANGS.map(l => <Chip key={l} on={f.languages.includes(l)} onClick={() => toggle('languages', l)}>{l}</Chip>)}</div>
      </Group>
      <Field label={c.targeting[0]} id="cc-targeting" error={errs.targeting} hint={c.targeting[2]}>
        <textarea {...bind('targeting')} rows={3} className={inputCls(errs.targeting)} placeholder={fm === 'google' ? 'running shoes\n"running shoes for men"\n[buy running shoes online]' : ''}/>
      </Field>
      <Group label={c.placeLabel} error={errs.placements}>
        {c.auto && <Check_ on={f.autoPlace} onChange={() => set('autoPlace', !f.autoPlace)}>{c.auto}</Check_>}
        {!f.autoPlace && <div className={'grid sm:grid-cols-2 gap-x-4 ' + (c.auto ? 'mt-1 pl-6' : '')}>{c.placements.map(p => <Check_ key={p} on={f.placements.includes(p)} onChange={() => toggle('placements', p)}>{p}</Check_>)}</div>}
      </Group>
    </div>,

    // Step 4: ad & tracking
    <div key="3" className="space-y-5">
      <Field label="Ad format" id="cc-format"><select {...bind('format')} className={inputCls()}>{c.formats.map(x => <option key={x}>{x}</option>)}</select></Field>
      {fm === 'google' && <>
        <Field label="Headlines" id="cc-headlines" error={errs.headlines} hint="3 to 15 headlines, one per line, up to 30 characters each. Google mixes them automatically." extra={<span className="text-xs text-muted">{lines(f.headlines).length}/15</span>}>
          <textarea {...bind('headlines')} rows={4} className={inputCls(errs.headlines)} placeholder={'Running Shoes Sale\nFree Delivery Across India\nCash on Delivery Available'}/>
        </Field>
        <Field label="Descriptions" id="cc-descriptions" error={errs.descriptions} hint="2 to 4 descriptions, one per line, up to 90 characters each." extra={<span className="text-xs text-muted">{lines(f.descriptions).length}/4</span>}>
          <textarea {...bind('descriptions')} rows={3} className={inputCls(errs.descriptions)}/>
        </Field>
        <Field label="Display path (optional)" id="cc-path1" error={errs.path} hint="Shown after your domain in the ad, up to 15 characters each.">
          <div className="flex items-center gap-1 text-sm"><span className="text-muted">yourdomain.in/</span><input {...bind('path1')} className={inputCls(errs.path)} placeholder="shoes"/><span className="text-muted">/</span><input aria-label="Display path 2" id="cc-path2" value={f.path2} onChange={e => set('path2', e.target.value)} className={inputCls(errs.path)} placeholder="sale"/></div>
        </Field>
      </>}
      {fm === 'youtube' && <>
        <Field label="YouTube video link" id="cc-videoUrl" error={errs.videoUrl} hint="Upload the video to your YouTube channel (public or unlisted) first."><input {...bind('videoUrl')} className={inputCls(errs.videoUrl)} placeholder="https://www.youtube.com/watch?v=…"/></Field>
        <Field label="Call-to-action headline" id="cc-headline" error={errs.headline} extra={<Count v={f.headline} max={15} hard/>}><input {...bind('headline')} className={inputCls(errs.headline)} placeholder="Shop the sale"/></Field>
      </>}
      {c.text && <>
        <Field label={c.text.primary[0]} id="cc-primary" error={errs.primary} extra={<Count v={f.primary} max={c.text.primary[1]}/>} hint="Longer text may be cut off with “See more”."><textarea {...bind('primary')} rows={3} className={inputCls(errs.primary)}/></Field>
        <Field label={c.text.headline[0]} id="cc-headline" error={errs.headline} extra={<Count v={f.headline} max={c.text.headline[1]}/>}><input {...bind('headline')} className={inputCls(errs.headline)}/></Field>
        {!(fm === 'linkedin' && f.format === 'Text ad') && <Field label="Image or video" id="cc-media" error={errs.media} hint={f.media ? 'Selected: ' + f.media : c.media}>
          <input id="cc-media" type="file" accept="image/jpeg,image/png,video/mp4" onChange={e => set('media', e.target.files[0]?.name || '')} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-brand-dark file:font-medium"/>
        </Field>}
      </>}
      {lead && c.leadForm && <Group label="Collect leads with">
        <div className="inline-flex rounded-md border border-line p-0.5">{[c.leadForm, 'Website'].map(m => <button type="button" key={m} aria-pressed={f.leadMethod === m} onClick={() => set('leadMethod', m)} className={'rounded px-4 py-1.5 text-sm ' + (f.leadMethod === m ? 'bg-brand text-white' : 'hover:bg-page')}>{m}</button>)}</div>
      </Group>}
      <Field label={urlLabel} id="cc-url" error={errs.url} hint={urlLabel === 'Privacy policy URL' ? 'Lead forms must link to your privacy policy.' : ''}><input {...bind('url')} type="url" className={inputCls(errs.url)} placeholder={app ? 'https://play.google.com/store/apps/details?id=…' : 'https://www.yourbrand.in/'}/></Field>
      {c.ctas && <Field label="Call to action" id="cc-cta"><select {...bind('cta')} className={inputCls()}>{c.ctas.map(x => <option key={x}>{x}</option>)}</select></Field>}
      {c.tag && <Field label={c.tag[0] + (flags(f).conv ? '' : ' (optional)')} id="cc-tag" error={errs.tag} hint={c.tag[2]}><input {...bind('tag')} className={inputCls(errs.tag)}/></Field>}
      <div>
        <Check_ on={f.utm} onChange={() => set('utm', !f.utm)}>Add UTM parameters for Google Analytics</Check_>
        {f.utm && utmUrl && <p className="text-xs text-muted break-all mt-1 pl-6">{utmUrl}</p>}
      </div>
    </div>,
  ];

  return <AnimatePresence>{open && <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 p-0 sm:p-4" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <motion.div role="dialog" aria-modal="true" aria-labelledby="cc-title" initial={{ y:16, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:16, opacity:0 }} transition={{ duration:.18 }} className="bg-white w-full sm:max-w-2xl rounded-t-xl sm:rounded-xl shadow-xl flex flex-col max-h-[92vh]">
      <div className="flex items-center justify-between px-5 pt-4"><h2 id="cc-title" className="font-bold text-lg">Create campaign</h2><button type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-md hover:bg-page"><X size={18}/></button></div>
      <ol className="flex gap-1 px-5 py-3 border-b border-line overflow-x-auto text-xs">{STEPS.map((s, i) =>
        <li key={s} className={'flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 ' + (i === step ? 'bg-brand text-white' : i < step ? 'bg-brand-soft text-brand-dark' : 'text-muted')} aria-current={i === step ? 'step' : undefined}>
          <span className="font-semibold">{i < step ? <Check size={12}/> : i + 1}</span>{s}</li>)}</ol>
      <div ref={box} tabIndex={-1} className="flex-1 overflow-y-auto px-5 py-4 outline-none">
        {tried && Object.keys(errs).length > 0 && <p role="alert" className="mb-4 rounded-md bg-red-50 text-bad text-sm px-3 py-2">Fix the highlighted fields to continue.</p>}
        {body[step]}
      </div>
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-line">
        <p className="hidden sm:flex items-center gap-1.5 text-xs text-muted"><Info size={14}/>Saved as a draft until an ad account is connected.</p>
        <div className="flex gap-2 ml-auto">
          <button type="button" onClick={step ? () => { setTried(false); setStep(step - 1); } : onClose} className="rounded-md border border-line px-4 py-2 text-sm font-medium hover:bg-page">{step ? 'Back' : 'Cancel'}</button>
          <button type="button" onClick={next} className="rounded-md bg-brand hover:bg-brand-dark text-white px-4 py-2 text-sm font-semibold">{step < STEPS.length - 1 ? 'Next' : 'Create campaign'}</button>
        </div>
      </div>
    </motion.div>
  </motion.div>}</AnimatePresence>;
}
