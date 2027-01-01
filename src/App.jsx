import { useState } from 'react';
import { NavLink,Link,Routes,Route,useLocation,useNavigate } from 'react-router';
import { motion,AnimatePresence } from 'motion/react';
import { LayoutDashboard,Megaphone,BarChart3,FileText,Bell,Plus,Plug,Menu,X,Home as HomeIcon } from 'lucide-react';
import Home from './pages/Home';
import Overview from './pages/Overview';
import Campaigns,{Detail} from './pages/Campaigns';
import { Platforms,Reports } from './pages/Analytics';
import Connections from './pages/Connections';
import { Select } from './components/ui';
import CreateCampaign from './components/CreateCampaign';
import { useCampaigns } from './data/store';
const NAV=[['/overview','Overview',LayoutDashboard],['/campaigns','Campaigns',Megaphone],['/platforms','Platforms',BarChart3],['/reports','Reports',FileText],['/connections','Connections',Plug]];
export default function App(){
  const [days,setDays]=useState(30),[open,setOpen]=useState(false),[creating,setCreating]=useState(false),[menu,setMenu]=useState(false),{pathname}=useLocation(),navigate=useNavigate();
  const pageTitle=pathname.startsWith('/campaigns/')?'Campaign details':(NAV.find(([to])=>to===pathname)?.[1]||'Overview');
  useCampaigns();
  if(pathname==='/') return <Home/>;
  return <div className="md:flex min-h-screen">
    <aside className="no-print bg-brand-dark text-white border-b md:border-b-0 md:border-r border-[#0E5731] md:w-44 lg:w-56 p-3 md:p-4 shrink-0 sticky top-0 z-40 md:h-screen md:self-start md:overflow-y-auto">
      <div className="flex items-center justify-between md:mb-6">
        <Link to="/" className="font-display font-bold text-lg lg:text-xl text-white flex items-center gap-2.5 hover:opacity-90 transition-opacity"><svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#FFFFFF"/><path d="M7.5 10.5C7.5 9.4 8.4 8.5 9.5 8.5H14.5C15.3 8.5 16 9.2 16 10V23.5C15.2 22.8 14.3 22.5 13.3 22.5H9.5C8.4 22.5 7.5 21.6 7.5 20.5V10.5Z" fill="#16834A"/><path d="M24.5 10.5C24.5 9.4 23.6 8.5 22.5 8.5H17.5C16.7 8.5 16 9.2 16 10V23.5C16.8 22.8 17.7 22.5 18.7 22.5H22.5C23.6 22.5 24.5 21.6 24.5 20.5V10.5Z" fill="#E6F4EA"/><path d="M18.8 17.5V15.2M21.2 17.5V12.5" stroke="#126B3D" strokeWidth="2.1" strokeLinecap="round"/><circle cx="21.2" cy="11.2" r="1.7" fill="#F28C28"/></svg><span>Channelbook</span></Link>
        <button type="button" onClick={()=>setMenu(!menu)} aria-label={menu?'Close navigation':'Open navigation'} aria-expanded={menu} className="md:hidden p-2 rounded-md text-white hover:bg-white/15 transition-colors">{menu?<X size={20}/>:<Menu size={20}/>}</button>
      </div>
      <nav className={(menu?'flex':'hidden')+' md:flex flex-col gap-1 mt-3 md:mt-0'}>
        <Link to="/" onClick={()=>setMenu(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/15 hover:text-white transition-colors whitespace-nowrap"><HomeIcon size={16}/>Home</Link>
        {NAV.map(([to,name,Icon])=><NavLink key={to} to={to} onClick={()=>setMenu(false)} className={({isActive})=>'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap '+(isActive?'bg-white text-brand-dark font-semibold shadow-sm':'text-white/80 hover:bg-white/15 hover:text-white')}><Icon size={16}/>{name}</NavLink>)}
      </nav>
    </aside>
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="md:sticky md:top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 px-4 md:px-6 py-3 border-b border-[#C5E3CE] bg-brand-soft/95 backdrop-blur-sm">
        <div className="font-display font-semibold text-base sm:text-lg text-brand-dark">{pageTitle}</div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 relative">
          <button onClick={()=>setCreating(true)} className="no-print inline-flex items-center gap-1.5 rounded-md bg-brand hover:bg-brand-dark text-white px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold active:scale-[.97] transition-transform shadow-sm whitespace-nowrap"><Plus size={15}/><span>Create campaign</span></button>
          <Select label="Date range" value={days} onChange={v=>setDays(+v)} options={[[7,'Last 7 days'],[30,'Last 30 days'],[90,'Last 90 days']]}/>
          <button aria-label="Notifications" aria-expanded={open} onClick={()=>setOpen(!open)} className="no-print p-2 rounded-md text-brand-dark hover:bg-white/75 transition-colors"><Bell size={18}/></button>
          <AnimatePresence>{open&&<motion.ul initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.15}} className="absolute right-0 top-11 z-20 w-64 max-w-[calc(100vw-2rem)] bg-white border border-line rounded-lg shadow-lg p-3 text-sm space-y-2"><li>Creator Spotlight is paused.</li><li>Summer Product Launch has completed.</li><li>New Year Teaser is still a draft.</li></motion.ul>}</AnimatePresence>
        </div>
      </header>
      <motion.main key={pathname} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:.2,ease:'easeOut'}} className="p-3 sm:p-4 md:p-6 max-w-7xl w-full mx-auto">
        <Routes><Route path="/overview" element={<Overview days={days}/>}/><Route path="/campaigns" element={<Campaigns days={days}/>}/><Route path="/campaigns/:id" element={<Detail days={days}/>}/><Route path="/platforms" element={<Platforms days={days}/>}/><Route path="/reports" element={<Reports days={days}/>}/><Route path="/connections" element={<Connections/>}/><Route path="*" element={<Overview days={days}/>}/></Routes>
      </motion.main>
    </div>
    <CreateCampaign open={creating} onClose={()=>setCreating(false)} onCreated={id=>{setCreating(false);navigate('/campaigns/'+id)}}/>
  </div>;
}
