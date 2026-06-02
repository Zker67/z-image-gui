
import { ASPECT_RATIOS } from '../lib/constants';

interface CyberRatioSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function CyberRatioSelector({ value, onChange }: CyberRatioSelectorProps) {
  return (
    <>
      {ASPECT_RATIOS.map((ratio) => {
        const isActive = value === ratio.label;
        // Calculate box size
        const maxDim = 20;
        let w = ratio.w;
        let h = ratio.h;
        if (w >= h) {
          h = (h / w) * maxDim;
          w = maxDim;
        } else {
          w = (w / h) * maxDim;
          h = maxDim;
        }

        return (
          <button
            key={ratio.label}
            onClick={() => onChange(ratio.label)}
            className={`
              flex flex-col items-center justify-center p-1 rounded transition-all duration-300 relative group
              ${isActive ? 'text-cp-yellow' : 'text-gray-500 hover:text-gray-300'}
            `}
            title={ratio.label}
          >
            {/* Visual Box Container - Centers the box horizontally and vertically within fixed height */}
            <div className="h-6 flex items-center justify-center mb-1 w-full">
              <div
                className={`border-2 transition-all duration-300 ${isActive ? 'border-cp-yellow shadow-[0_0_10px_rgba(255,170,0,0.5)]' : 'border-current opacity-60'}`}
                style={{ width: `${w}px`, height: `${h}px` }}
              ></div>
            </div>

            {/* Text Label */}
            <span className={`text-[9px] font-mono leading-none ${isActive ? 'font-bold' : 'opacity-80'}`}>
              {ratio.label}
            </span>
          </button>
        );
      })}
    </>
  );
}
