import { useState } from 'react';
import { Link } from 'react-router';
import { motion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { CAMPAIGNS, PLATFORMS } from '../data/mock';
import { totals, series, fmt } from '../utils/metrics';
import { PIcon } from '../components/ui';

const EASE = [0.22, 1, 0.36, 1];
const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.5, ease: EASE },
};

const COMPARE = [
  [
    '01',
    'Reporting across channels',
    'Opening six tabs every Monday morning and pasting rows into Excel.',
    'One unified ledger across Meta, Google, YouTube, LinkedIn & ShareChat.',
  ],
  [
    '02',
    'Budget & GST clarity',
    'Tracking raw ad spend and getting surprised by 18% GST on the invoice.',
    'Live ₹ lakh/crore totals with built-in 18% GST estimates before launch.',
  ],
  [
    '03',
    'Attribution & profitability',
    'Optimising for clicks while unprofitable campaigns quietly burn margin.',
    'Side-by-side share of spend vs. share of revenue and real ROAS.',
  ],
  [
    '04',
    'Launching new campaigns',
    'Missing required fields, forgetting UTM tags, or rushing live changes.',
    'Guided 4-step drafts reviewed by a human before a single rupee spends.',
  ],
];

const STEPS = [
  ['01', 'Connect ad accounts', 'Link Meta Business, Google Ads, LinkedIn or ShareChat from one permissions screen.'],
  ['02', 'Read the full picture', 'See spend, reach, conversions, CPA and ROAS together in INR on IST dates.'],
  ['03', 'Draft, approve, ship', 'Build channel-accurate campaign drafts and keep final approval in your hands.'],
];

const Logo = () => (
  <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
    <rect width="32" height="32" rx="7" fill="#126B3D" />
    <path d="M7.5 10.5C7.5 9.4 8.4 8.5 9.5 8.5H14.5C15.3 8.5 16 9.2 16 10V23.5C15.2 22.8 14.3 22.5 13.3 22.5H9.5C8.4 22.5 7.5 21.6 7.5 20.5V10.5Z" fill="#FFFFFF" />
    <path d="M24.5 10.5C24.5 9.4 23.6 8.5 22.5 8.5H17.5C16.7 8.5 16 9.2 16 10V23.5C16.8 22.8 17.7 22.5 18.7 22.5H22.5C23.6 22.5 24.5 21.6 24.5 20.5V10.5Z" fill="#E6F4EA" />
    <path d="M18.8 17.5V15.2M21.2 17.5V12.5" stroke="#126B3D" strokeWidth="2.1" strokeLinecap="round" />
    <circle cx="21.2" cy="11.2" r="1.7" fill="#F28C28" />
  </svg>
);

function MiniArea({ data, color = '#16834A' }) {
  const max = Math.max(...data) || 1;
  const min = Math.min(...data) || 0;
  const range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1 || 1)) * 100},${28 - ((v - min) / range) * 24}`);
  const line = pts.join(' ');
  const fill = `0,32 ${line} 100,32`;
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="w-full h-12" aria-hidden="true">
      <polygon points={fill} fill={color} fillOpacity="0.1" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Home() {
  const [range, setRange] = useState(30);
  const [budget, setBudget] = useState(50000);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const now = totals(CAMPAIGNS, range);
  const trend = series(CAMPAIGNS, range);
  const platforms = Object.keys(PLATFORMS);
  const ranked = platforms
    .map(p => ({ p, ...totals(CAMPAIGNS.filter(c => c.platform === p), range) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const gst = Math.round(budget * 0.18);
  const totalWithGst = budget + gst;
  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="min-h-screen bg-page text-ink">
      {/* Scroll progress rule */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-brand origin-left z-50 pointer-events-none"
      />

      {/* Top navigation */}
      <header className="sticky top-0 z-40 bg-page/90 backdrop-blur-md border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-lg text-ink tracking-tight">
            <Logo />
            <span>Channelbook</span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-muted">
            <button type="button" onClick={() => scrollTo('gap')} className="hover:text-ink transition-colors">Why it exists</button>
            <button type="button" onClick={() => scrollTo('built')} className="hover:text-ink transition-colors">What it solves</button>
            <button type="button" onClick={() => scrollTo('workflow')} className="hover:text-ink transition-colors">Workflow</button>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/connections" className="hidden sm:inline-flex items-center px-3 py-1.5 text-sm font-medium text-ink hover:text-brand-dark transition-colors">
              Connections
            </Link>
            <Link to="/overview" className="inline-flex items-center gap-1.5 rounded-md bg-brand-dark hover:bg-brand text-white px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap">
              Open dashboard
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — editorial split, live interactive ledger */}
      <section className="border-b border-line bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-22 grid lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="lg:pt-4"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand mb-4">
              Ad analytics for India · INR &amp; IST
            </p>
            <h1 className="text-[2.3rem] sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.06] tracking-[-0.03em] text-ink mb-6">
              See which ad rupees actually earn profit.
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-lg mb-8">
              One workspace for Facebook, Instagram, Google, YouTube, LinkedIn and ShareChat. Track true spend, revenue and ROAS in ₹ — without spreadsheets, guesswork or accidental launches.
            </p>
            <div className="flex flex-wrap items-center gap-3 mb-10">
              <Link to="/overview" className="inline-flex items-center gap-2 rounded-md bg-brand-dark hover:bg-brand text-white px-5 py-3 text-sm font-semibold transition-colors">
                Launch dashboard
                <ArrowRight size={16} />
              </Link>
              <Link to="/campaigns" className="inline-flex items-center gap-2 rounded-md border border-field/50 hover:border-ink text-ink px-5 py-3 text-sm font-semibold transition-colors">
                Browse campaigns
              </Link>
            </div>
            <div className="pt-6 border-t border-line flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-muted">
              <span className="font-medium text-ink">Channels supported</span>
              {platforms.map(p => (
                <span key={p} className="inline-flex items-center gap-1.5">
                  <PIcon p={p} className="size-3.5" />
                  <span>{p}</span>
                </span>
              ))}
            </div>
          </motion.div>

          {/* Interactive Live Ledger Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
            className="border border-line rounded-xl bg-page overflow-hidden"
          >
            <div className="px-4 sm:px-5 py-3.5 bg-white border-b border-line flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted font-medium">Portfolio ledger</p>
                <p className="text-sm font-semibold text-ink">Last {range} days</p>
              </div>
              <div className="inline-flex rounded-md bg-page border border-line p-0.5 text-xs font-medium">
                {[7, 30, 90].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setRange(d)}
                    className={'relative px-2.5 py-1 rounded transition-colors ' + (range === d ? 'text-white' : 'text-muted hover:text-ink')}
                  >
                    {range === d && (
                      <motion.span
                        layoutId="hero-range-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-brand-dark rounded"
                      />
                    )}
                    <span className="relative z-10">{d}d</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-line bg-white border-b border-line">
              <div className="p-4 sm:p-5">
                <p className="text-xs text-muted mb-1">Ad spend</p>
                <p className="text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-ink">{fmt.spend(now.spend)}</p>
                <p className="text-xs text-accent-text mt-1">excl. 18% GST</p>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-muted mb-1">Attributed revenue</p>
                <p className="text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-brand-dark">{fmt.revenue(now.revenue)}</p>
                <p className="text-xs text-brand mt-1 font-medium">{fmt.roas(now.roas)} blended ROAS</p>
              </div>
            </div>

            <div className="px-4 sm:px-5 pt-3 pb-1 bg-white border-b border-line">
              <div className="flex items-center justify-between text-[11px] text-muted mb-1">
                <span>Daily revenue trajectory</span>
                <span>{fmt.conv(now.conv)} conversions</span>
              </div>
              <MiniArea data={trend.map(t => t.revenue)} />
            </div>

            <div className="px-4 sm:px-5 py-3 divide-y divide-line text-xs">
              {ranked.map(r => (
                <div key={r.p} className="py-2 grid grid-cols-[1fr_4.5rem_3.2rem] items-center gap-2">
                  <span className="inline-flex items-center gap-2 font-medium text-ink truncate">
                    <PIcon p={r.p} className="size-3.5" />
                    {r.p}
                  </span>
                  <span className="text-right text-muted">{fmt.spend(r.spend)}</span>
                  <span className="text-right font-semibold text-brand-dark">{fmt.roas(r.roas)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why it's required — clean editorial comparison ledger */}
      <section id="gap" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <motion.div {...reveal} className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-12 mb-10 items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-text mb-3">Why it exists</p>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              Separate dashboards hide where your margin goes.
            </h2>
          </div>
          <p className="text-muted text-base sm:text-lg leading-relaxed max-w-xl lg:justify-self-end">
            Teams rarely struggle to spend ad budget. They struggle to reconcile six ad managers, Indian tax math and client reporting before the next week starts.
          </p>
        </motion.div>

        <div className="border-t border-ink/20 divide-y divide-line">
          <div className="hidden md:grid grid-cols-[3rem_14rem_1fr_1fr] gap-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
            <span />
            <span>Area</span>
            <span>Without Channelbook</span>
            <span className="text-brand-dark">With Channelbook</span>
          </div>
          {COMPARE.map(([num, area, before, after], i) => (
            <motion.div
              key={num}
              {...reveal}
              transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
              className="py-5 sm:py-6 grid md:grid-cols-[3rem_14rem_1fr_1fr] gap-2 md:gap-6 items-start"
            >
              <span className="text-xs font-semibold text-muted">{num}</span>
              <h3 className="font-display font-semibold text-base sm:text-lg text-ink">{area}</h3>
              <p className="text-sm text-muted leading-relaxed">
                <span className="md:hidden text-[11px] uppercase tracking-wider font-semibold block text-muted/80 mb-0.5">Before</span>
                {before}
              </p>
              <p className="text-sm text-ink leading-relaxed flex items-start gap-2">
                <Check size={15} className="text-brand shrink-0 mt-0.5 hidden md:block" />
                <span>
                  <span className="md:hidden text-[11px] uppercase tracking-wider font-semibold block text-brand-dark mb-0.5">With Channelbook</span>
                  {after}
                </span>
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* What it solves — sticky editorial column + concrete interactive widgets */}
      <section id="built" className="bg-white border-y border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand mb-3">What it solves</p>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight mb-4">
              Built around Indian ad operations, not generic templates.
            </h2>
            <p className="text-muted text-base leading-relaxed mb-6">
              From GST-aware campaign budgets to human-approved drafts, every screen answers one practical question: is this spend paying back?
            </p>
            <Link to="/overview" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-brand transition-colors">
              Try it inside the workspace
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="space-y-12">
            {/* Block 1: Interactive GST calculator */}
            <motion.div {...reveal} className="border-t border-line pt-8">
              <div className="flex items-baseline justify-between gap-4 mb-2">
                <h3 className="font-display font-semibold text-xl">18% GST budget awareness</h3>
                <span className="text-xs font-medium text-muted">en-IN · ₹</span>
              </div>
              <p className="text-sm text-muted leading-relaxed mb-5 max-w-lg">
                Ad platforms bill Indian accounts with 18% GST on top of campaign spend. Slide to preview what your real monthly outflow looks like.
              </p>
              <div className="rounded-xl border border-line bg-page p-5">
                <div className="flex items-center justify-between text-sm mb-3">
                  <label htmlFor="gst-slider" className="text-muted">Planned campaign budget</label>
                  <span className="font-semibold text-ink">₹{budget.toLocaleString('en-IN')}</span>
                </div>
                <input
                  id="gst-slider"
                  type="range"
                  min={10000}
                  max={500000}
                  step={5000}
                  value={budget}
                  onChange={e => setBudget(+e.target.value)}
                  className="w-full accent-[#16834A] cursor-pointer mb-5"
                />
                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-line text-sm">
                  <div>
                    <p className="text-xs text-muted">Media spend</p>
                    <p className="font-semibold text-ink mt-0.5">₹{budget.toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">GST (18%)</p>
                    <p className="font-semibold text-accent-text mt-0.5">₹{gst.toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Total payable</p>
                    <p className="font-semibold text-brand-dark mt-0.5">₹{totalWithGst.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Block 2: Spend vs revenue clarity */}
            <motion.div {...reveal} className="border-t border-line pt-8">
              <h3 className="font-display font-semibold text-xl mb-2">Spend vs. revenue, side by side</h3>
              <p className="text-sm text-muted leading-relaxed mb-5 max-w-lg">
                Spot the gap between where your budget goes and where your conversions come from across every active platform.
              </p>
              <div className="rounded-xl border border-line bg-page p-5 space-y-3.5">
                {ranked.slice(0, 4).map(s => {
                  const spendPct = Math.min(100, (s.spend / (now.spend || 1)) * 100);
                  const revPct = Math.min(100, (s.revenue / (now.revenue || 1)) * 100);
                  return (
                    <div key={s.p} className="grid grid-cols-[6.5rem_1fr_3.2rem] items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                        <PIcon p={s.p} className="size-3.5" />
                        {s.p}
                      </span>
                      <div className="space-y-1">
                        <div className="h-2 rounded-sm bg-white overflow-hidden">
                          <div className="h-full bg-accent rounded-sm" style={{ width: spendPct + '%' }} />
                        </div>
                        <div className="h-2 rounded-sm bg-white overflow-hidden">
                          <div className="h-full bg-brand rounded-sm" style={{ width: revPct + '%' }} />
                        </div>
                      </div>
                      <span className="text-right font-semibold text-brand-dark">{fmt.roas(s.roas)}</span>
                    </div>
                  );
                })}
                <div className="pt-2 border-t border-line flex items-center gap-5 text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-accent" />Share of spend</span>
                  <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-sm bg-brand" />Share of revenue</span>
                </div>
              </div>
            </motion.div>

            {/* Block 3: Human-in-the-loop safety */}
            <motion.div {...reveal} className="border-t border-line pt-8">
              <h3 className="font-display font-semibold text-xl mb-2">Nothing goes live without you</h3>
              <p className="text-sm text-muted leading-relaxed mb-5 max-w-lg">
                Channelbook guides you through each platform's exact campaign fields — objectives, placements, cities, languages, pixels and UTMs — and saves everything as a reviewable draft.
              </p>
              <div className="rounded-xl border border-line bg-page p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted font-semibold mb-1">Draft status</p>
                  <p className="font-medium text-sm text-ink">Festive Retargeting · Meta · ₹22,000/day</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft text-accent-text px-3 py-1 text-xs font-semibold">
                  Awaiting approval
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Dark contrast statement band: 3-step workflow */}
      <section id="workflow" className="bg-brand-dark text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <motion.div {...reveal} className="max-w-xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/65 mb-3">Workflow</p>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              Three calm steps instead of six chaotic tabs.
            </h2>
          </motion.div>
          <div className="grid md:grid-cols-3 border-t border-white/20 divide-y md:divide-y-0 md:divide-x divide-white/20">
            {STEPS.map(([num, title, desc], i) => (
              <motion.div
                key={num}
                {...reveal}
                transition={{ duration: 0.45, delay: i * 0.07, ease: EASE }}
                className="py-7 md:py-8 md:px-7 first:md:pl-0 last:md:pr-0"
              >
                <span className="text-xs font-semibold tracking-widest text-accent block mb-4">{num}</span>
                <h3 className="font-display font-semibold text-xl mb-2.5">{title}</h3>
                <p className="text-sm text-white/75 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div {...reveal} className="mt-14 pt-10 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-display font-semibold text-2xl sm:text-3xl mb-1.5">See your workspace in action.</h3>
              <p className="text-sm text-white/75">Explore the live INR dashboard, compare platforms, or draft your next campaign.</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/overview" className="inline-flex items-center gap-2 rounded-md bg-white text-brand-dark hover:bg-brand-soft px-5 py-3 text-sm font-semibold transition-colors">
                Open dashboard
                <ArrowRight size={16} />
              </Link>
              <Link to="/connections" className="inline-flex items-center gap-2 rounded-md border border-white/30 hover:bg-white/10 text-white px-5 py-3 text-sm font-semibold transition-colors">
                Connect accounts
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-page border-t border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <Link to="/" className="flex items-center gap-2 font-display font-semibold text-sm text-ink">
            <Logo />
            <span>Channelbook</span>
          </Link>
          <p>Unified ad analytics &amp; campaign drafts for Indian teams.</p>
          <div className="flex items-center gap-5 font-medium">
            <Link to="/overview" className="hover:text-ink transition-colors">Overview</Link>
            <Link to="/campaigns" className="hover:text-ink transition-colors">Campaigns</Link>
            <Link to="/reports" className="hover:text-ink transition-colors">Reports</Link>
            <Link to="/connections" className="hover:text-ink transition-colors">Connections</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
