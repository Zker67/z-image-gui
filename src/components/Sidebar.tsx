import { Settings, Layers, Zap, HelpCircle, Terminal, Server } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { CyberpunkLogo } from './CyberpunkLogo';

export type AppTab = 'create' | 'gallery' | 'hacker' | 'service';

interface SidebarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onOpenGuide: () => void;
  onOpenSettings: () => void;
}

export function Sidebar({ activeTab, onTabChange, onOpenGuide, onOpenSettings }: SidebarProps) {
  return (
    <aside className="w-20 xl:w-64 bg-cp-black/90 border-r border-cp-yellow/20 backdrop-blur-md flex flex-col justify-between transition-all duration-300 relative">
      {/* Tech Pattern Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
        backgroundImage: `linear-gradient(rgba(0, 240, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.1) 1px, transparent 1px)`,
        backgroundSize: '20px 20px'
      }}></div>

      {/* Logo Section with Smooth Transition */}
      <div className="p-4 xl:p-6 z-10 relative h-20 flex items-center">
        {/* Desktop / Expanded Logo */}
        <div className="absolute left-6 opacity-0 xl:opacity-100 transition-opacity duration-300 pointer-events-none xl:pointer-events-auto whitespace-nowrap">
          <CyberpunkLogo
            text="Z-IMG"
            subText="V.2.0.77. Zker67"
          />
        </div>

        {/* Mobile / Collapsed Logo */}
        <div className="absolute left-1/2 -translate-x-1/2 xl:opacity-0 transition-opacity duration-300 pointer-events-auto xl:pointer-events-none">
          <CyberpunkLogo
            text="Z"
            showCursor={false}
            className="transform scale-125"
          />
        </div>
      </div>

      <nav className="flex-1 px-2 xl:px-4 py-8 space-y-4 z-10">
        <NavButton
          active={activeTab === 'create'}
          onClick={() => onTabChange('create')}
          icon={<Zap size={24} />}
          label="神经中枢 (NET)"
        />
        <NavButton
          active={activeTab === 'gallery'}
          onClick={() => onTabChange('gallery')}
          icon={<Layers size={24} />}
          label="数据仓库 (DATA)"
        />
        <NavButton
          active={activeTab === 'service'}
          onClick={() => onTabChange('service')}
          icon={<Server size={24} />}
          label="网络矩阵 (SERVICE)"
        />
        <NavButton
          active={activeTab === 'hacker'}
          onClick={() => onTabChange('hacker')}
          icon={<Terminal size={24} />}
          label="黑客指令 (TOOLS)"
        />
      </nav>

      {/* ... Footer ... */}
      <div className="p-0 xl:p-4 z-10 flex flex-col gap-1 text-[10px] text-gray-600 font-mono overflow-hidden transition-all duration-300 max-h-0 xl:max-h-40 opacity-0 xl:opacity-60">
        {/* Content remains same, just wrapper logic changed above */}
        <div className="flex justify-between">
          <span>SYS.MEM</span>
          <span className="text-cp-blue">64TB</span>
        </div>
        <div className="flex justify-between">
          <span>NET.SPD</span>
          <span className="text-green-500">10Gbps</span>
        </div>
        <div className="flex justify-between">
          <span>SEC.LVL</span>
          <span className="text-cp-red">CRITICAL</span>
        </div>
        <div className="h-px bg-gray-800 my-1"></div>
        <div className="text-[9px] tracking-widest text-center text-gray-700">NO SYSTEM IS SAFE</div>
      </div>

      <div className="py-4 border-t border-gray-800 space-y-4">
        <button
          onClick={onOpenGuide}
          className="flex items-center gap-0 xl:gap-4 pl-7 text-gray-400 hover:text-white transition-colors w-full justify-start group"
        >
          <HelpCircle size={24} className="shrink-0" />
          <span className="font-orbitron overflow-hidden whitespace-nowrap max-w-0 xl:max-w-[200px] opacity-0 xl:opacity-100 transition-all duration-500">操作指南 (GUIDE)</span>
        </button>
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-0 xl:gap-4 pl-7 text-gray-400 hover:text-cp-red transition-colors w-full justify-start group"
        >
          <Settings size={24} className="shrink-0" />
          <span className="font-orbitron overflow-hidden whitespace-nowrap max-w-0 xl:max-w-[200px] opacity-0 xl:opacity-100 transition-all duration-500">系统设置 (SYS)</span>
        </button>
      </div>
    </aside>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  const { playHover, playClick } = useSound();

  return (
    <button
      onClick={() => { playClick(); onClick(); }}
      onMouseEnter={playHover}
      className={`w-full flex items-center gap-0 xl:gap-4 pl-5 py-3 transition-all duration-300 group relative overflow-hidden clip-corner
        ${active
          ? 'bg-cp-yellow/10 text-cp-yellow'
          : 'text-gray-400 hover:text-white hover:bg-white/5'
        } justify-start`}
      style={{
        clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)'
      }}
    >
      {/* Active Indicator Bar */}
      {active && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-cp-yellow shadow-[0_0_10px_#FCEE0A]"></div>
      )}

      {/* Hover Light Sweep */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>

      <div className={`relative z-10 flex items-center gap-0 xl:gap-4 ${active ? 'translate-x-0 xl:translate-x-2' : 'group-hover:translate-x-0 xl:group-hover:translate-x-1'} transition-transform duration-300`}>
        <div className={`${active ? 'drop-shadow-[0_0_5px_rgba(252,238,10,0.8)]' : ''} shrink-0`}>{icon}</div>

        {/* Responsive Text: Max-width animation for smooth collapse */}
        <span className="font-orbitron tracking-wider text-sm overflow-hidden whitespace-nowrap opacity-0 xl:opacity-100 max-w-0 xl:max-w-[200px] transition-all duration-500 ease-in-out">
          {label}
        </span>
      </div>
    </button>
  );
}
