
interface CyberResolutionSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function CyberResolutionSelector({ value, onChange }: CyberResolutionSelectorProps) {
  // Logic: 
  // "UHD" (1024) = Left / Blue.
  // "2K" (2048) = Right / Yellow.

  const is2K = value === '2048'; // false = UHD(1024), true = 2K(2048)

  return (
    <div className="flex items-center gap-1 h-full">
      {/* Left Label: UHD (Blue) */}
      <button
        onClick={() => onChange('1024')}
        className={`text-[10px] font-bold font-orbitron leading-none transition-colors cursor-pointer border-none bg-transparent p-0 ${!is2K ? 'text-cp-blue drop-shadow-[0_0_5px_rgba(0,240,255,0.8)]' : 'text-gray-600 hover:text-gray-400'}`}
      >
        UHD
      </button>

      {/* Horizontal Switch */}
      <button
        onClick={() => onChange(is2K ? '1024' : '2048')}
        className="w-8 h-4 rounded-full bg-black border border-gray-700 relative flex items-center transition-all hover:border-cp-blue shadow-[inset_0_0_5px_rgba(0,0,0,0.8)]"
        title="Resolution Switch"
      >
        {/* Track Highlight (Optional) */}
        <div className="absolute inset-x-1 h-[2px] bg-gray-800 rounded-full top-1/2 -translate-y-1/2" />

        {/* Thumb */}
        <div
          className={`
                absolute w-3 h-3 rounded-full transition-all duration-300 shadow-[0_0_5px_rgba(0,0,0,0.5)] top-0.5
                ${is2K ? 'left-[calc(100%-14px)] bg-cp-yellow shadow-[0_0_8px_rgba(255,170,0,0.6)]' : 'left-0.5 bg-cp-blue shadow-[0_0_8px_rgba(0,240,255,0.6)]'}
            `}
        >
        </div>
      </button>

      {/* Right Label: 2K (Yellow) */}
      <button
        onClick={() => onChange('2048')}
        className={`text-[10px] font-bold font-orbitron leading-none transition-colors cursor-pointer border-none bg-transparent p-0 ${is2K ? 'text-cp-yellow drop-shadow-[0_0_5px_rgba(255,170,0,0.8)]' : 'text-gray-600 hover:text-gray-400'}`}
      >
        2K
      </button>
    </div>
  );
}
