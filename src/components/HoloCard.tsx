import React, { useRef, useState } from 'react';
import { useSound } from '../hooks/useSound';

interface HoloCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  onContextMenu?: (e: React.MouseEvent) => void;
}

export function HoloCard({ children, className = '', onClick, onContextMenu }: HoloCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('');
  const [style, setStyle] = useState({});
  const { playHoloHover } = useSound(); // Add sound hook

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element.
    const y = e.clientY - rect.top;  // y position within the element.

    // Calculate rotation
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Max rotation deg
    const maxDeg = 8;

    const rotateX = ((y - centerY) / centerY) * -maxDeg; // Invert Y for correct tilt
    const rotateY = ((x - centerX) / centerX) * maxDeg;

    setTransform(`perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`);

    // Dynamic lighting
    const lightX = (x / rect.width) * 100;
    const lightY = (y / rect.height) * 100;
    setStyle({
      backgroundImage: `radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255, 255, 255, 0.1) 0%, transparent 80%)`
    });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setStyle({});
  };

  return (
    <div
      ref={cardRef}
      className={`relative transition-transform duration-100 ease-out will-change-transform ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => {
        try { playHoloHover(); } catch { }
      }}
      onClick={onClick}
      onContextMenu={onContextMenu}
      style={{ transform }}
    >
      {children}
      {/* Glare overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-20 mix-blend-overlay transition-opacity duration-300"
        style={style}
      />
    </div>
  );
}
