import { useState, useEffect, useRef } from 'react';

interface CyberpunkLogoProps {
  text?: string;
  subText?: string;
  className?: string;
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&Zs';

export function CyberpunkLogo({ text = "Z-IMG", subText, className = "", showCursor = true }: CyberpunkLogoProps & { showCursor?: boolean }) {
  const [displayText, setDisplayText] = useState(text);
  const intervalRef = useRef<number | null>(null);

  const startScramble = () => {
    let iteration = 0;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = window.setInterval(() => {
      setDisplayText(() =>
        text.split('').map((_, index) => {
          if (index < iteration) {
            return text[index];
          }
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        }).join('')
      );

      if (iteration >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
      }

      iteration += 1 / 3; // Speed control
    }, 30);
  };

  useEffect(() => {
    // Initial entrance animation
    startScramble();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div
      className={`relative group cursor-default select-none ${className}`}
      onMouseEnter={startScramble}
    >
      {/* Main Text with Neon Effect */}
      <h1 className="text-2xl xl:text-3xl font-orbitron font-bold text-cp-yellow tracking-widest relative z-10">
        {displayText}
        {showCursor && <span className="animate-pulse text-cp-blue ml-1">_</span>}
      </h1>

      {/* Subtext */}
      {subText && (
        <p className="text-xs text-cp-blue font-mono mt-1 hidden xl:block tracking-wider opacity-70 group-hover:opacity-100 transition-opacity">
          {subText}
        </p>
      )}

      {/* Glow Backbone */}
      <div className="absolute inset-0 bg-cp-yellow/0 group-hover:bg-cp-yellow/5 blur-xl transition-all duration-500 rounded-full"></div>
    </div>
  );
}
