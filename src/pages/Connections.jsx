import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, RefreshCw, LoaderCircle, CircleCheck, ExternalLink, Clock } from 'lucide-react';
import { CONNECTORS } from '../data/connectors';
import { CONNECTIONS, setConnection } from '../data/store';
import { Panel, PIcon } from '../components/ui';

const when = t => new Date(t).toLocaleString('en-IN', { dateStyle:'medium', timeStyle:'short' });
const ago = t => { const m = Math.round((Date.now() - new Date(t)) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : when(t); };
const btn = 'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ';
const primary = btn + 'bg-brand hover:bg-brand-dark text-white';
const ghost = btn + 'border border-line hover:bg-page';

function Icons({ c, size = 'size-5' }) { return <span className="flex -space-x-1">{c.platforms.map(p => <span key={p} className="rounded-full bg-white p-1 ring-1 ring-line"><PIcon p={p} className={size}/></span>)}</span>; }

function ConnectDialog({ c, existing, onClose }) {
  const [step, setStep] = useState(existing ? (c.method === 'manual' ? 'manual' : 'select') : c.method === 'manual' ? 'manual' : 'consent');
  const [picked, setPicked] = useState(existing?.accounts?.map(a => a.id) || c.accounts?.map(a => a.id) || []);
  const [adv, setAdv] = useState(existing?.advertiserId || ''), [mail, setMail] = useState(existing?.managerEmail || ''), [err, setErr] = useState({});

  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', esc); return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', esc); };
  }, [onClose]);
  useEffect(() => { if (step !== 'auth') return; const t = setTimeout(() => setStep('select'), 1400); return () => clearTimeout(t); }, [step]);

  const now = new Date().toISOString();
  const saveOauth = () => {
    if (!picked.length) { setErr({ picked:'Choose at least one ad account.' }); return; }
    setConnection(c.id, { status:'connected', accounts:c.accounts.filter(a => picked.includes(a.id)), assets:c.assets || [], connectedAt:existing?.connectedAt || now, lastSync:now });
    onClose();
  };
  const saveManual = () => {
    const e = {};
    if (!/^\d{6,20}$/.test(adv.trim())) e.adv = 'Enter the numeric advertiser ID from your ShareChat Ads dashboard.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) e.mail = 'Enter a valid email address.';
    setErr(e); if (Object.keys(e).length) return;
    setConnection(c.id, { status:existing?.status || 'pending', advertiserId:adv.trim(), managerEmail:mail.trim(), accounts:[{ id:adv.trim(), name:'ShareChat advertiser ' + adv.trim(), meta:'INR · Asia/Kolkata' }], connectedAt:existing?.connectedAt || now, lastSync:existing?.lastSync || null });
    onClose();
  };
  const input = e => 'w-full border rounded-md px-3 py-2 text-sm ' + (e ? 'border-bad' : 'border-field');

  return <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 sm:p-4" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <motion.div role="dialog" aria-modal="true" aria-labelledby="cd-title" initial={{ y:16, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:16, opacity:0 }} transition={{ duration:.18 }} className="bg-white w-full sm:max-w-lg rounded-t-xl sm:rounded-xl shadow-xl max-h-[92vh] overflow-y-auto">
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-line">
        <div className="flex items-center gap-3"><Icons c={c}/><h2 id="cd-title" className="font-bold text-lg">{existing ? 'Manage' : 'Connect'} {c.name}</h2></div>
        <button onClick={onClose} aria-label="Close" className="p-1.5 rounded-md hover:bg-page"><X size={18}/></button>
      </div>
      <div className="px-5 py-4 text-sm">
        {step === 'consent' && <>
          <p className="mb-3">You'll sign in with {c.provider} and approve access. Channelbook will be able to:</p>
          <ul className="space-y-2 mb-4">{c.scopes.map(([code, text]) => <li key={code} className="flex gap-2"><CircleCheck size={16} className="text-brand mt-0.5 shrink-0"/><span>{text}<code className="block text-xs text-muted break-all">{code}</code></span></li>)}</ul>
          <div className="rounded-md bg-page p-3 mb-4"><p className="font-medium mb-1">Before you start</p><ul className="list-disc pl-5 text-muted space-y-0.5">{c.requirements.map(r => <li key={r}>{r}</li>)}</ul></div>
          <p className="flex gap-2 text-xs text-muted mb-4"><ShieldCheck size={16} className="shrink-0 text-brand"/>Channelbook never sees your {c.provider} password. You can remove access at any time from your {c.provider} settings.</p>
          <div className="flex justify-end gap-2"><button onClick={onClose} className={ghost}>Cancel</button><button onClick={() => setStep('auth')} className={primary}>Continue with {c.provider}</button></div>
        </>}
        {step === 'auth' && <div className="py-10 text-center" role="status"><LoaderCircle className="mx-auto mb-3 animate-spin text-brand" size={28}/><p className="font-medium">Waiting for {c.provider} to confirm access…</p><p className="text-muted text-xs mt-1">Finish signing in on the {c.provider} page.</p></div>}
        {step === 'select' && <>
          <fieldset className="mb-4"><legend className="font-medium mb-2">Choose the ad accounts to use in Channelbook</legend>
            <div className="space-y-2">{c.accounts.map(a => <label key={a.id} className={'flex items-start gap-3 rounded-md border p-3 cursor-pointer ' + (picked.includes(a.id) ? 'border-brand bg-brand-soft/50' : 'border-line')}>
              <input type="checkbox" className="mt-0.5 accent-[#16834A]" checked={picked.includes(a.id)} onChange={() => { setErr({}); setPicked(picked.includes(a.id) ? picked.filter(x => x !== a.id) : [...picked, a.id]); }}/>
              <span><span className="font-medium block">{a.name}</span><span className="text-xs text-muted">{c.id === 'google' ? 'Customer ID' : 'Account ID'} {a.id} · {a.meta}</span></span>
            </label>)}</div>
            {err.picked && <p className="text-xs text-bad mt-1">{err.picked}</p>}
          </fieldset>
          {c.assets && <div className="mb-4"><p className="font-medium mb-1">Also connected</p><ul className="text-muted space-y-0.5">{c.assets.map(a => <li key={a}>{a}</li>)}</ul></div>}
          <div className="flex justify-end gap-2"><button onClick={onClose} className={ghost}>Cancel</button><button onClick={saveOauth} className={primary}>{existing ? 'Save' : 'Finish connecting'}</button></div>
        </>}
        {step === 'manual' && <>
          <p className="mb-4 text-muted">{c.desc}</p>
          <div className="space-y-4 mb-4">
            <div><label htmlFor="cd-adv" className="font-medium block mb-1">Advertiser ID</label><input id="cd-adv" value={adv} onChange={e => setAdv(e.target.value)} inputMode="numeric" className={input(err.adv)}/>{err.adv && <p className="text-xs text-bad mt-1">{err.adv}</p>}</div>
            <div><label htmlFor="cd-mail" className="font-medium block mb-1">ShareChat account manager's email</label><input id="cd-mail" type="email" value={mail} onChange={e => setMail(e.target.value)} className={input(err.mail)} placeholder="name@sharechat.co"/>{err.mail && <p className="text-xs text-bad mt-1">{err.mail}</p>}</div>
          </div>
          <div className="flex justify-end gap-2"><button onClick={onClose} className={ghost}>Cancel</button><button onClick={saveManual} className={primary}>{existing ? 'Save' : 'Request access'}</button></div>
        </>}
      </div>
    </motion.div>
  </motion.div>;
}

function Card({ c, conn, onConnect }) {
  const [syncing, setSyncing] = useState(false), [confirm, setConfirm] = useState(false);
  const sync = () => { setSyncing(true); setTimeout(() => { setConnection(c.id, { ...conn, lastSync:new Date().toISOString() }); setSyncing(false); }, 1000); };
  const status = !conn ? ['Not connected', 'bg-page text-muted'] : conn.status === 'pending' ? ['Pending approval', 'bg-accent-soft text-accent-text'] : ['Connected', 'bg-brand-soft text-brand-dark'];
  return <section className={'bg-white border rounded-xl p-4 sm:p-5 flex flex-col transition-colors '+(conn?.status==='connected'?'border-[#C5E3CE]':'border-line')}>
    <div className="flex items-start justify-between gap-3 mb-3">
      <div className="flex items-center gap-3"><Icons c={c} size="size-6"/><div><h2 className="font-display font-semibold tracking-tight text-ink">{c.name}</h2><p className="text-[11px] uppercase tracking-wider font-medium text-muted">{c.platforms.join(' · ')}</p></div></div>
      <span className={'rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ' + status[1]}>{status[0]}</span>
    </div>
    <p className="text-sm text-muted mb-4">{c.desc}</p>
    {conn ? <>
      <ul className="text-sm divide-y divide-line border-y border-line mb-3">{conn.accounts.map(a => <li key={a.id} className="py-2 flex justify-between gap-3"><span className="font-medium">{a.name}</span><span className="text-muted text-xs text-right">{a.id}<br/>{a.meta}</span></li>)}</ul>
      <p className="text-xs text-muted mb-4 flex items-center gap-1.5"><Clock size={13}/>{conn.status === 'pending' ? `Requested ${when(conn.connectedAt)}. We'll confirm once ShareChat grants access.` : `Connected ${when(conn.connectedAt)} · Last synced ${ago(conn.lastSync)}`}</p>
      <div className="mt-auto flex flex-wrap gap-2">
        {conn.status !== 'pending' && <button onClick={sync} disabled={syncing} className={ghost}><RefreshCw size={14} className={syncing ? 'animate-spin' : ''}/>{syncing ? 'Syncing…' : 'Sync now'}</button>}
        <button onClick={onConnect} className={ghost}>{c.method === 'manual' ? 'Edit details' : 'Manage accounts'}</button>
        {confirm ? <span className="flex items-center gap-2 text-sm">Disconnect?<button onClick={() => setConnection(c.id, null)} className={btn + 'bg-bad text-white'}>Yes</button><button onClick={() => setConfirm(false)} className={ghost}>No</button></span>
          : <button onClick={() => setConfirm(true)} className={btn + 'text-bad hover:bg-red-50'}>Disconnect</button>}
      </div>
    </> : <>
      <ul className="text-sm list-disc pl-5 text-muted space-y-0.5 mb-4">{c.requirements.map(r => <li key={r}>{r}</li>)}</ul>
      <div className="mt-auto"><button onClick={onConnect} className={primary}>Connect</button></div>
    </>}
    {c.manage && conn && <a href={c.manage} target="_blank" rel="noreferrer" className="mt-3 text-xs text-brand-dark inline-flex items-center gap-1 hover:underline">Review access in {c.provider} settings<ExternalLink size={12}/></a>}
  </section>;
}

export default function Connections() {
  const [open, setOpen] = useState(null);
  const done = CONNECTORS.filter(c => CONNECTIONS[c.id]?.status === 'connected').length;
  return <>
    <Panel title="Connected accounts" extra={<span className="text-sm text-muted">{done} of {CONNECTORS.length} connected</span>}>
      <p className="text-sm text-muted">Connect the ad accounts you run campaigns from so Channelbook can show their spend and results in one place.</p>
    </Panel>
    <div className="grid lg:grid-cols-2 gap-4">{CONNECTORS.map(c => <Card key={c.id} c={c} conn={CONNECTIONS[c.id]} onConnect={() => setOpen(c.id)}/>)}</div>
    <AnimatePresence>{open && <ConnectDialog key={open} c={CONNECTORS.find(c => c.id === open)} existing={CONNECTIONS[open]} onClose={() => setOpen(null)}/>}</AnimatePresence>
  </>;
}
