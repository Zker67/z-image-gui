import { AlertTriangle, X, Check } from 'lucide-react';
import { createPortal } from 'react-dom';

interface CyberpunkConfirmProps {
  isOpen: boolean;
  message: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function CyberpunkConfirm({ isOpen, message, onConfirm, onCancel }: CyberpunkConfirmProps) {
  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[100001] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={onCancel}
    >
      <div
        className="bg-cp-black border-2 border-cp-red w-full max-w-md p-6 relative shadow-[0_0_50px_rgba(255,0,60,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Corners */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cp-red"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cp-red"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cp-red"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cp-red"></div>

        <div className="flex items-center gap-3 text-cp-red mb-4">
          <AlertTriangle size={32} className="animate-pulse" />
          <h2 className="text-xl font-orbitron font-bold tracking-widest text-shadow-neon-red">WARNING // 警告</h2>
        </div>

        <div className="text-gray-300 font-mono text-sm mb-8 leading-relaxed border-l-2 border-cp-red/30 pl-4 py-2">
          {message}
        </div>

        <div className="flex gap-4 font-orbitron">
          <button
            onClick={onCancel}
            className="flex-1 py-3 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-all flex items-center justify-center gap-2 group"
          >
            <X size={18} className="group-hover:rotate-90 transition-transform" />
            CANCEL (取消)
          </button>

          <button
            onClick={onConfirm}
            className="flex-1 py-3 bg-cp-red/10 border border-cp-red text-cp-red hover:bg-cp-red hover:text-black transition-all flex items-center justify-center gap-2 relative overflow-hidden group shadow-[0_0_15px_rgba(255,0,60,0.4)]"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Check size={18} />
              CONFIRM (确认)
            </span>
            <div className="absolute inset-0 bg-cp-red transform translate-x-full group-hover:translate-x-0 transition-transform duration-300 -z-0"></div>
          </button>
        </div>

        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-cp-red font-mono opacity-50">
          SYSTEM_OVERRIDE_REQUIRED
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
