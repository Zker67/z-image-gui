import { AppTab } from './Sidebar';

interface AppHeaderProps {
  activeTab: AppTab;
}

/**
 * 主内容区顶部的赛博朋克大标题 (随 activeTab 切换文案)。
 * 纯展示组件，由 App 在非紧凑模式下渲染。
 */
export function AppHeader({ activeTab }: AppHeaderProps) {
  return (
    <header className="header-responsive flex flex-col md:flex-row justify-between items-end p-3 md:px-6 md:pb-1 md:pt-3 shrink-0 z-20 transition-all duration-300 relative overflow-hidden bg-gradient-to-b from-cp-black via-cp-black/90 to-transparent">
      {/* Top Border Line with Deco */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cp-yellow/50 to-transparent"></div>

      <div className="relative z-10 w-full">
        {/* Label Row - Relaxed spacing */}
        <div className="flex items-center gap-2 mb-0.5 opacity-70 scale-90 origin-left">
          <div className="flex gap-1">
            <div className="w-1 h-1 bg-cp-yellow"></div>
            <div className="w-1 h-1 bg-cp-yellow"></div>
            <div className="w-1 h-1 bg-cp-yellow"></div>
          </div>
          <span className="text-[10px] font-mono text-cp-blue tracking-[0.3em] uppercase">
            {activeTab === 'create' ? '// NEURAL_NETWORK_V.2.0 //' :
              activeTab === 'gallery' ? '// DATA_WAREHOUSE_V.1.0 //' :
                activeTab === 'hacker' ? '// NETRUNNER_TOOLS_V.1.0 //' :
                  '// NETWORK_MATRIX_V.3.0 //'}
          </span>
        </div>

        {/* Main Title Row - Standard spacing (removed negative margin) */}
        <div className="flex items-baseline relative mt-0">
          {/* Decorative Brackets */}
          <span className="hidden md:block text-5xl font-thin text-gray-800 font-orbitron select-none mr-3 transform translate-y-1">[</span>

          <div className="relative group cursor-default">
            {/* Main Text */}
            <h2 className="text-4xl md:text-6xl font-black font-orbitron text-white cy-title tracking-tighter uppercase leading-none italic relative z-10 mix-blend-screen">
              {activeTab === 'create' ? 'NEURAL' : activeTab === 'gallery' ? 'DATA' : activeTab === 'hacker' ? 'HACKER' : 'NETWORK'}
              <span className="text-cp-yellow ml-2">
                {activeTab === 'create' ? 'COMPOSITION' : activeTab === 'gallery' ? 'REPOSITORY' : activeTab === 'hacker' ? 'DIRECTIVES' : 'MATRIX'}
              </span>
            </h2>

            {/* Ghost Text (Glitch Effect) */}
            <h2 className="absolute top-0 left-[2px] text-4xl md:text-6xl font-black font-orbitron text-cp-red/50 tracking-tighter uppercase leading-none italic opacity-0 group-hover:opacity-100 cy-glitch-layer pointer-events-none select-none z-0">
              {activeTab === 'create' ? 'NEURAL' : activeTab === 'gallery' ? 'DATA' : activeTab === 'hacker' ? 'HACKER' : 'NETWORK'}
              <span className="ml-2">
                {activeTab === 'create' ? 'COMPOSITION' : activeTab === 'gallery' ? 'REPOSITORY' : activeTab === 'hacker' ? 'DIRECTIVES' : 'MATRIX'}
              </span>
            </h2>
          </div>

          <span className="hidden md:block text-5xl font-thin text-gray-800 font-orbitron select-none ml-3 transform translate-y-1">]</span>
        </div>

        {/* Subtitle / Deco Row - Relaxed margin */}
        <div className="flex items-center gap-4 mt-1 ml-1 scale-90 origin-left">
          <div className="h-[2px] w-8 bg-cp-red"></div>
          <span className="text-xs font-bold font-rajdhani text-gray-500 tracking-widest uppercase">
            {activeTab === 'create' ? '神经网路構成システム' :
              activeTab === 'gallery' ? '記録保管所アーカイブ' :
                activeTab === 'hacker' ? 'ハッカー指令セット' :
                  'ネットワーク行列プロトコル'}
          </span>
          <div className="h-[1px] flex-1 bg-gray-800"></div>
          <div className="text-[10px] font-mono text-cp-yellow bg-cp-yellow/10 px-2 py-0.5 border border-cp-yellow/30">
            SYS.READY
          </div>
        </div>
      </div>
    </header>
  );
}
