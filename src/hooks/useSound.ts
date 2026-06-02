/**
 * @file useSound.ts
 * @description 音效管理 Hook
 * 
 * 基于 Web Audio API 的轻量级音效引擎。
 * 提供悬停、点击、确认等系统音效的合成与播放。
 * 维护全局静音状态 (isSoundEnabled)。
 */

import { useCallback, useRef } from 'react';

// 全局静音状态 - 模块级变量，允许在组件外控制且不依赖 Context
let isSoundEnabled = true;

export const setGlobalSoundEnabled = (enabled: boolean) => {
  isSoundEnabled = enabled;
};

export function useSound() {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const getCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const playOscillator = (freq: number, type: OscillatorType, duration: number, vol: number = 0.1) => {
    if (!isSoundEnabled) return; // Mute check

    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Ignore audio errors
    }
  };

  const playHover = useCallback(() => {
    playOscillator(800, 'sine', 0.05, 0.02);
  }, []);

  const playClick = useCallback(() => {
    playOscillator(1200, 'square', 0.05, 0.05);
    setTimeout(() => playOscillator(600, 'sawtooth', 0.05, 0.05), 50);
  }, []);

  const playConfirm = useCallback(() => {
    playOscillator(880, 'sine', 0.1, 0.1);
    setTimeout(() => playOscillator(1760, 'sine', 0.2, 0.1), 100);
  }, []);

  const playBootNote = useCallback((freq: number = 440, type: OscillatorType = 'square', dur: number = 0.05) => {
    playOscillator(freq, type, dur, 0.05);
  }, []);

  const playBootBeep = useCallback(() => {
    if (!isSoundEnabled) return; // Mute check
    // Simple "Beep Beep" - Delayed in BootSequence
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);

      gain.gain.setValueAtTime(0.1, t);
      gain.gain.setValueAtTime(0.1, t + 0.1);
      gain.gain.linearRampToValueAtTime(0, t + 0.15);

      // Second beep
      gain.gain.setValueAtTime(0.1, t + 0.25);
      gain.gain.setValueAtTime(0.1, t + 0.35);
      gain.gain.linearRampToValueAtTime(0, t + 0.4);

      osc.connect(gain).connect(ctx.destination);
      osc.start(); osc.stop(t + 0.5);
    } catch (e) { }
  }, []);

  const playEngineStart = useCallback(() => {
    if (!isSoundEnabled) return; // Mute check
    // Engine Start: Rising Sawtooth + Low rumble
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;

      // Rumble
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(50, t);
      osc1.frequency.linearRampToValueAtTime(150, t + 0.8);
      gain1.gain.setValueAtTime(0.2, t);
      gain1.gain.linearRampToValueAtTime(0, t + 0.8);

      // High rev
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(100, t);
      osc2.frequency.exponentialRampToValueAtTime(800, t + 0.5);
      gain2.gain.setValueAtTime(0.05, t);
      gain2.gain.linearRampToValueAtTime(0, t + 0.5);

      osc1.connect(gain1).connect(ctx.destination);
      osc2.connect(gain2).connect(ctx.destination);

      osc1.start(); osc1.stop(t + 0.8);
      osc2.start(); osc2.stop(t + 0.5);
    } catch (e) { }
  }, []);

  const playGenerationComplete = useCallback(() => {
    if (!isSoundEnabled) return; // Mute check
    // Toaster "Ding" / High Bell
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.0); // Long tail

      osc.connect(gain).connect(ctx.destination);
      osc.start(); osc.stop(t + 2.0);
    } catch (e) { }
  }, []);

  const playHoloHover = useCallback(() => {
    if (!isSoundEnabled) return; // Mute check
    // Holo Shimmer: Modulated Sine high pitch
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.linearRampToValueAtTime(1200, t + 0.05);

      gain.gain.setValueAtTime(0.02, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.1);

      osc.connect(gain).connect(ctx.destination);
      osc.start(); osc.stop(t + 0.1);
    } catch (e) { }
  }, []);

  const playGlitchHover = useCallback(() => {
    if (!isSoundEnabled) return;
    // Glitch: Random Sawtooth bursts
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;

      // Create 2-3 short random bursts
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = Math.random() > 0.5 ? 'sawtooth' : 'square';
        // Random freq between 200 and 2000
        const freq = 200 + Math.random() * 1800;
        osc.frequency.setValueAtTime(freq, t + i * 0.03);

        gain.gain.setValueAtTime(0.05, t + i * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.03 + 0.05);

        osc.connect(gain).connect(ctx.destination);
        osc.start(t + i * 0.03);
        osc.stop(t + i * 0.03 + 0.05);
      }
    } catch (e) { }
  }, []);

  return { playHover, playClick, playConfirm, playBootNote, playBootBeep, playEngineStart, playGenerationComplete, playHoloHover, playGlitchHover };
}
