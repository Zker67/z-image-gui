import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * GenerationAnimate V67 - Combo Counter + Timer (连击计数+计时器版)
 * 
 * New Features:
 * - Left side: Combo counter (shows at 5+ clicks, fades on deactivation)
 * - Right side: Activation timer (xx.xxs format, locks on deactivation)
 * - Cyberpunk font and sci-fi animations
 */
export function GenerationAnimate() {
  const [isHovered, setIsHovered] = useState(false);
  const [boostLevel, setBoostLevel] = useState(0);
  const [targetBoost, setTargetBoost] = useState(0);
  const [hoverDecay, setHoverDecay] = useState(0);
  const [ringBoost, setRingBoost] = useState(0);

  // Smoothed visual values
  const [smoothScale, setSmoothScale] = useState(1);
  const [smoothBrightness, setSmoothBrightness] = useState(1);
  const [smoothGlow, setSmoothGlow] = useState(0.3);
  const [smoothRingOpacity, setSmoothRingOpacity] = useState(0.25);

  // Activation state with grace period
  const [isActivated, setIsActivated] = useState(false);
  const [exitAnimation, setExitAnimation] = useState(false);
  const gracePeriodRef = useRef(0);

  // Combo counter and timer
  const [comboCount, setComboCount] = useState(0);
  const [displayTime, setDisplayTime] = useState(0);
  const [showCombo, setShowCombo] = useState(false);
  const [comboFading, setComboFading] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [timerFading, setTimerFading] = useState(false);

  // Glitch state
  const [glitchOffset, setGlitchOffset] = useState(0);
  const [glitchActive, setGlitchActive] = useState(false);
  const [chargedFlash, setChargedFlash] = useState(false);

  const rotationRef = useRef(0);
  const ringRotationRef = useRef(0);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const [rotation, setRotation] = useState(0);
  const [ringRotation, setRingRotation] = useState(0);

  const BASE_SPEED = 360 / 4000;
  const HOVER_SPEED = 360 / 1000;
  const MAX_SPEED = 360 / 200;
  const RING_BASE_SPEED = 360 / 12000;
  const RING_MAX_SPEED = 360 / 1000;

  const DECAY_RATE = 22.5;
  const ACTIVATED_DECAY_RATE = 35;
  const RING_MAXED_DECAY_RATE = 50;
  const RING_DECAY_RATE = 30;
  const HOVER_DECAY_RATE = 2;
  const BOOST_PER_CLICK = 15;
  const RING_BOOST_PER_CLICK = 12.5;
  const MAX_BOOST = 100;
  const ACTIVATION_THRESHOLD = 0.7;
  const GRACE_PERIOD = 0.5;
  const GRACE_PERIOD_RING_MAXED = 1.5;
  const LERP_SPEED = 8;

  const maxDurationRef = useRef(0);

  const handleClick = useCallback(() => {
    if (isActivated) {
      setRingBoost(prev => Math.min(prev + RING_BOOST_PER_CLICK, 100));
      const diminishFactor = Math.max(0.2, 1 - maxDurationRef.current * 0.1);
      setTargetBoost(prev => Math.min(prev + BOOST_PER_CLICK * diminishFactor, MAX_BOOST));

      // Increment combo
      setComboCount(prev => {
        const next = prev + 1;
        if (next >= 5 && !showCombo) {
          setShowCombo(true);
        }
        return next;
      });

      setGlitchActive(true);
      setGlitchOffset(Math.random() * 4 - 2);
      setTimeout(() => setGlitchActive(false), 100);
    } else {
      maxDurationRef.current = 0;
      setTargetBoost(prev => Math.min(prev + BOOST_PER_CLICK, MAX_BOOST));
    }
  }, [isActivated, showCombo]);

  const lerp = (current: number, target: number, speed: number, delta: number) => {
    const diff = target - current;
    const step = diff * Math.min(1, speed * delta);
    return current + step;
  };

  // Handle activation state changes
  useEffect(() => {
    if (isActivated) {
      setShowTimer(true);
      setTimerFading(false);
      setDisplayTime(0); // Reset timer on activation
    }
  }, [isActivated]);

  // Handle deactivation
  useEffect(() => {
    if (!isActivated && showCombo) {
      setComboFading(true);
      const timer = setTimeout(() => {
        setShowCombo(false);
        setComboFading(false);
        setComboCount(0);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isActivated, showCombo]);

  useEffect(() => {
    if (!isActivated && showTimer) {
      // Fade out 2.5s after deactivation
      const timer = setTimeout(() => {
        setTimerFading(true);
        setTimeout(() => {
          setShowTimer(false);
          setTimerFading(false);
        }, 500);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isActivated, showTimer]);

  useEffect(() => {
    const animate = (time: number) => {
      if (lastTimeRef.current === 0) lastTimeRef.current = time;
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;
      const deltaSeconds = delta / 1000;

      if (isHovered) {
        setHoverDecay(prev => Math.min(1, prev + deltaSeconds * 5));
      } else {
        setHoverDecay(prev => {
          if (prev <= 0) return 0;
          const easeMultiplier = 1 + (1 - prev) * 2;
          return Math.max(0, prev - deltaSeconds * HOVER_DECAY_RATE * easeMultiplier);
        });
      }

      setBoostLevel(prev => {
        if (targetBoost > prev) {
          return Math.min(targetBoost, prev + deltaSeconds * 200);
        }
        return prev;
      });

      if (targetBoost > 0) {
        const boostFactor = targetBoost / MAX_BOOST;
        const isRingMaxed = ringBoost >= 90;
        let currentDecayRate = DECAY_RATE;
        if (isActivated) {
          currentDecayRate = isRingMaxed ? RING_MAXED_DECAY_RATE : ACTIVATED_DECAY_RATE;
        }
        const decayAmount = deltaSeconds * currentDecayRate * (1 + boostFactor);
        setTargetBoost(prev => Math.max(0, prev - decayAmount));
      }
      setBoostLevel(prev => Math.max(0, Math.min(prev, targetBoost)));

      if (ringBoost > 0) {
        setRingBoost(prev => Math.max(0, prev - deltaSeconds * RING_DECAY_RATE));
      }

      const boostFactor = boostLevel / MAX_BOOST;
      let targetSpeed = BASE_SPEED;
      if (boostLevel > 0) {
        targetSpeed = HOVER_SPEED + (MAX_SPEED - HOVER_SPEED) * boostFactor;
      } else {
        targetSpeed = BASE_SPEED + (HOVER_SPEED - BASE_SPEED) * hoverDecay;
      }

      rotationRef.current = (rotationRef.current + delta * targetSpeed) % 360;
      setRotation(rotationRef.current);

      const ringSpeedFactor = ringBoost / 100;
      const ringSpeed = RING_BASE_SPEED + (RING_MAX_SPEED - RING_BASE_SPEED) * ringSpeedFactor;
      ringRotationRef.current = (ringRotationRef.current + delta * ringSpeed) % 360;
      setRingRotation(ringRotationRef.current);

      const aboveThreshold = boostLevel >= MAX_BOOST * ACTIVATION_THRESHOLD;

      if (aboveThreshold) {
        gracePeriodRef.current = 0;
        if (!isActivated) {
          setIsActivated(true);
          setChargedFlash(true);
          setTimeout(() => setChargedFlash(false), 300);
        }
      } else if (isActivated) {
        const isRingMaxed = ringBoost >= 90;
        const currentGracePeriod = isRingMaxed ? GRACE_PERIOD_RING_MAXED : GRACE_PERIOD;
        gracePeriodRef.current += deltaSeconds;
        if (gracePeriodRef.current >= currentGracePeriod) {
          setExitAnimation(true);
          setTimeout(() => {
            setIsActivated(false);
            setExitAnimation(false);
          }, 300);
          gracePeriodRef.current = 0;
        }
      }

      if (isActivated) {
        maxDurationRef.current += deltaSeconds;
        setDisplayTime(prev => prev + deltaSeconds);
      } else {
        maxDurationRef.current = 0;
      }

      if (isActivated && Math.random() < 0.02) {
        setGlitchActive(true);
        setGlitchOffset(Math.random() * 3 - 1.5);
        setTimeout(() => setGlitchActive(false), 50 + Math.random() * 100);
      }

      const effectFactor = Math.max(boostFactor, hoverDecay * 0.3);
      const targetScale = (isHovered || boostLevel > 0 || hoverDecay > 0.1) ? 1.1 + boostFactor * 0.1 : 1;
      const targetBrightness = 1 + effectFactor * 0.5;
      const targetGlow = 0.3 + effectFactor * 0.7;
      const targetRingOpacity = isActivated ? 0.9 : 0.25;

      setSmoothScale(prev => lerp(prev, targetScale, LERP_SPEED, deltaSeconds));
      setSmoothBrightness(prev => lerp(prev, targetBrightness, LERP_SPEED, deltaSeconds));
      setSmoothGlow(prev => lerp(prev, targetGlow, LERP_SPEED * 0.5, deltaSeconds));
      setSmoothRingOpacity(prev => lerp(prev, targetRingOpacity, LERP_SPEED, deltaSeconds));

      animationRef.current = requestAnimationFrame(animate);
    };
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, [isHovered, boostLevel, targetBoost, hoverDecay, ringBoost, isActivated]);

  const LIGHTNING_PATH = "M 18 2 L 6 16 H 14 L 12 30 L 26 14 H 18 L 20 2 Z";
  const boostFactor = boostLevel / MAX_BOOST;
  const effectFactor = Math.max(boostFactor, hoverDecay * 0.3);

  const formatTime = (seconds: number) => seconds.toFixed(2) + 's';

  return (
    <div
      className="relative w-full h-full flex items-center justify-center isolate cursor-pointer select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');
        
        @keyframes lightning-flicker {
          0%, 100% { opacity: 1; filter: brightness(1); }
          50% { opacity: 0.85; filter: brightness(1.1); }
          75% { opacity: 1; filter: brightness(1.05); }
        }
        @keyframes glow-breathe {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.25; transform: scale(1.05); }
        }
        @keyframes max-pulse {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
        @keyframes charged-burst {
          0% { transform: scale(1); }
          30% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
        @keyframes exit-shrink {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(0.9); opacity: 0.7; }
        }
        @keyframes cyber-appear {
          0% { opacity: 0; transform: scale(0.8); filter: blur(3px); }
          60% { opacity: 1; transform: scale(1.05); filter: blur(0); }
          100% { opacity: 1; transform: scale(1); filter: blur(0); }
        }
        @keyframes cyber-fade {
          0% { opacity: 1; transform: scale(1); filter: blur(0); }
          100% { opacity: 0; transform: scale(0.8); filter: blur(4px); }
        }
        .cyber-font {
          font-family: 'Orbitron', 'Consolas', monospace;
          font-weight: 700;
          text-shadow: 0 0 4px #FAFF00, 0 0 8px rgba(250,255,0,0.5);
        }
      `}</style>

      {/* Combo Counter - Left Side */}
      {showCombo && (
        <div
          className="absolute left-[50%] top-[50%] pointer-events-none cyber-font"
          style={{
            transform: 'translate(-280px, -50%)',
            color: '#FAFF00',
            fontSize: '28px',
            animation: comboFading ? 'cyber-fade 1.5s ease-out forwards' : 'cyber-appear 0.3s ease-out',
          }}
        >
          <span style={{ fontSize: '16px', opacity: 0.7 }}>COMBO</span>
          <br />
          <span>{comboCount}x</span>
        </div>
      )}

      {/* Activation Timer - Right Side */}
      {showTimer && (
        <div
          className="absolute left-[50%] top-[50%] pointer-events-none cyber-font"
          style={{
            transform: 'translate(180px, -50%)',
            color: '#FAFF00',
            fontSize: '28px',
            animation: timerFading ? 'cyber-fade 0.5s ease-out forwards' : 'cyber-appear 0.3s ease-out',
            textAlign: 'left',
          }}
        >
          <span style={{ fontSize: '16px', opacity: 0.7 }}>TIME</span>
          <br />
          <span style={{ fontVariantNumeric: 'tabular-nums', minWidth: '100px', display: 'inline-block' }}>
            {formatTime(displayTime)}
          </span>
        </div>
      )}

      {/* Multi-layered Background Glow */}
      <div
        className="absolute w-[80px] h-[80px] rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(255,255,255,${smoothGlow * 0.25}) 0%, transparent 70%)`,
          transform: `scale(${1 + smoothGlow * 0.2})`,
        }}
      />
      <div
        className="absolute w-[150px] h-[150px] rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(255,230,0,${0.03 + smoothGlow * 0.3}) 0%, transparent 70%)`,
          transform: `scale(${1 + smoothGlow * 0.25})`,
        }}
      />
      <div
        className="absolute w-[200px] h-[200px] rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(250,255,0,${0.02 + smoothGlow * 0.35}) 0%, transparent 70%)`,
          transform: `scale(${1 + smoothGlow * 0.3})`,
          animation: boostLevel > 0 ? 'none' : 'glow-breathe 3s ease-in-out infinite',
        }}
      />
      <div
        className="absolute w-[280px] h-[280px] rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(250,255,0,${smoothGlow * 0.2}) 0%, transparent 80%)`,
          transform: `scale(${1 + smoothGlow * 0.4})`,
        }}
      />

      {/* Main Container */}
      <div
        className="relative w-[380px] h-[380px] flex items-center justify-center"
        style={{
          transform: `scale(${smoothScale})`,
          filter: `
            drop-shadow(0 0 1px rgba(255,255,255,${0.3 + smoothGlow * 0.3}))
            drop-shadow(0 0 ${2 + smoothGlow * 3}px #FAFF00)
            drop-shadow(0 0 ${4 + smoothGlow * 8}px rgba(250,255,0,${smoothGlow * 0.8}))
            drop-shadow(0 0 ${8 + smoothGlow * 16}px rgba(250,255,0,${smoothGlow * 0.4}))
            brightness(${smoothBrightness})
          `.trim()
        }}
      >

        {/* Outer Ring */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ opacity: smoothRingOpacity }}
        >
          <svg
            viewBox="0 0 100 100"
            className="w-[80%] h-[80%]"
            style={{ transform: `rotate(${ringRotation}deg)` }}
          >
            <defs>
              <filter id="yellow-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke={isActivated ? "#FAFF00" : "#00D9FF"}
              strokeWidth={isActivated ? "1.5" : "0.3"}
              strokeDasharray="2 4"
              filter={isActivated ? "url(#yellow-glow)" : "none"}
              style={isActivated ? { animation: 'max-pulse 0.3s ease-in-out infinite' } : {}}
            />
          </svg>
        </div>

        {/* Main Arcs */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg
            viewBox="0 0 360 360"
            className="w-[60%] h-[60%]"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <defs>
              <linearGradient id="arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FAFF00" />
                <stop offset="50%" stopColor="#FFE600" />
                <stop offset="100%" stopColor="#FAFF00" />
              </linearGradient>
            </defs>
            <path d="M 180 10 A 170 170 0 0 1 350 180" fill="none" stroke="url(#arc-grad)" strokeWidth="18" strokeLinecap="square" />
            <path d="M 180 350 A 170 170 0 0 1 10 180" fill="none" stroke="url(#arc-grad)" strokeWidth="18" strokeLinecap="square" />
          </svg>
        </div>

        {/* Lightning Bolt */}
        <div
          className="absolute inset-0 flex items-center justify-center z-10"
          style={{
            animation: exitAnimation
              ? 'exit-shrink 0.3s ease-out'
              : (chargedFlash
                ? 'charged-burst 0.3s ease-out'
                : (boostLevel > 0 ? 'none' : 'lightning-flicker 2s ease-in-out infinite')),
            transform: glitchActive ? `translateX(${glitchOffset}px)` : 'none',
            filter: glitchActive ? 'hue-rotate(20deg) brightness(1.3)' : 'none',
          }}
        >
          <svg viewBox="0 0 32 32" className="w-[22%] h-[22%]">
            <defs>
              <linearGradient id="bolt-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FAFF00" />
                <stop offset="100%" stopColor="#FFD700" />
              </linearGradient>
            </defs>
            <path
              d={LIGHTNING_PATH}
              fill={isActivated ? "url(#bolt-grad)" : "none"}
              stroke="url(#bolt-grad)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              style={{ transition: 'fill 0.3s ease' }}
            />
            <path
              d={LIGHTNING_PATH}
              fill="none"
              stroke="white"
              strokeWidth="0.8"
              strokeOpacity={0.5 + effectFactor * 0.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </div>

      </div>
    </div>
  );
}
