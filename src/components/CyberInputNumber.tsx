import { ChevronDown } from 'lucide-react';

interface CyberInputNumberProps {
  value: number | string;
  onChange: (val: number | string) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const CyberInputNumber = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  placeholder,
  disabled,
  className
}: CyberInputNumberProps) => {

  const handleIncrement = () => {
    if (disabled) return;
    const currentVal = value === '' ? 0 : Number(value);
    let newVal = currentVal + step;
    if (max !== undefined && newVal > max) newVal = max;
    onChange(newVal);
  };

  const handleDecrement = () => {
    if (disabled) return;
    const currentVal = value === '' ? 0 : Number(value);
    let newVal = currentVal - step;
    if (min !== undefined && newVal < min) newVal = min;
    onChange(newVal);
  };

  return (
    <div className="relative group/number w-full">
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === '') {
            onChange('');
          } else {
            onChange(Number(val));
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        className={`appearance-none bg-black p-1.5 font-mono text-xs focus:outline-none w-full pr-5 no-spinner ${className}`}
        style={{ WebkitAppearance: 'none', MozAppearance: 'textfield' }}
      />

      {/* Custom Spinners (Visible on Hover) */}
      {!disabled && (
        <div className="absolute top-[1px] bottom-[1px] right-[1px] w-5 flex flex-col border-l border-gray-700 opacity-0 group-hover/number:opacity-100 transition-opacity bg-black/90">
          <button
            type="button"
            onClick={handleIncrement}
            className="flex-1 flex items-center justify-center hover:bg-cp-blue/20 hover:text-cp-blue text-gray-500 transition-colors"
          >
            <ChevronDown size={10} className="rotate-180" />
          </button>
          <button
            type="button"
            onClick={handleDecrement}
            className="flex-1 flex items-center justify-center hover:bg-cp-blue/20 hover:text-cp-blue text-gray-500 transition-colors border-t border-gray-800"
          >
            <ChevronDown size={10} />
          </button>
        </div>
      )}
    </div>
  );
};
