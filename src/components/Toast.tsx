import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
  type?: 'success' | 'error' | 'info';
  duration?: number;
}

export function Toast({ message, isVisible, onClose, type = 'success', duration = 2000 }: ToastProps) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const toastContent = (
    <div
      className={`fixed top-24 left-1/2 -translate-x-1/2 z-[200000] flex items-center gap-3 px-6 py-3 
        bg-black/90 backdrop-blur-xl border border-l-4 shadow-[0_0_30px_rgba(0,0,0,0.5)]
        transition-all duration-300 pointer-events-none
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}
        ${type === 'success' ? 'border-l-green-500 border-gray-700' :
          type === 'error' ? 'border-l-red-500 border-gray-700' :
            'border-l-cp-blue border-gray-700'}
      `}
    >
      {type === 'success' && <CheckCircle2 className="text-green-500" size={20} />}
      {type === 'error' && <AlertCircle className="text-red-500" size={20} />}

      <span className="font-orbitron tracking-wider text-white text-sm">
        {message}
      </span>

      {/* Decorative corners */}
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-gray-500/50"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-gray-500/50"></div>
    </div>
  );

  return createPortal(toastContent, document.body);
}
