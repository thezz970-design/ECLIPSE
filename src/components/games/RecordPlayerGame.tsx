import React, { useState, useEffect, useRef } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface RecordPlayerGameProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

export default function RecordPlayerGame({ onClose, onUnlock }: RecordPlayerGameProps) {
  const { playSFX } = useAudio();
  const [rpm, setRpm] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const isDragging = useRef(false);
  const prevAngle = useRef(0);
  const lastTime = useRef(Date.now());
  const velocitySamples = useRef<number[]>([]);
  const recordRef = useRef<HTMLDivElement>(null);

  const calculateAngle = (clientX: number, clientY: number) => {
    if (!recordRef.current) return 0;
    const rect = recordRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return Math.atan2(clientY - centerY, clientX - centerX);
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    isDragging.current = true;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    prevAngle.current = calculateAngle(clientX, clientY);
    lastTime.current = Date.now();
    velocitySamples.current = [];
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging.current) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const angle = calculateAngle(clientX, clientY);
    const now = Date.now();
    const dt = (now - lastTime.current) / 1000; // in seconds

    if (dt > 0.01) {
      let diff = angle - prevAngle.current;
      // Handle arctan wrap-around
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;

      // angular velocity in rad/sec
      const radSec = diff / dt;
      // Convert to RPM: (rad/sec) * 60 / (2 * PI)
      const currentRpm = Math.abs(radSec * 60 / (Math.PI * 2));

      velocitySamples.current.push(currentRpm);
      if (velocitySamples.current.length > 8) velocitySamples.current.shift();

      const avgRpm = velocitySamples.current.reduce((a, b) => a + b, 0) / velocitySamples.current.length;

      // Cap maximum displayed RPM
      setRpm(Math.min(100, Math.round(avgRpm)));

      // Check for success (33 RPM ± 1)
      if (Math.round(avgRpm) >= 32 && Math.round(avgRpm) <= 34 && !unlocked) {
        setUnlocked(true);
        playSFX('secret');
        onUnlock('Turntable Tuned! Clue unlocked: "The coordinates lead to: 25.7617°N, 80.1918°W — Miami Beach, 1974."');
      }

      // Play occasional static scratch sound as they spin
      if (Math.random() > 0.96) {
        playSFX('needle');
      }

      prevAngle.current = angle;
      lastTime.current = now;
    }
  };

  const handleEnd = () => {
    isDragging.current = false;
    // Gradually slow down RPM
    const interval = setInterval(() => {
      setRpm(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return Math.floor(prev * 0.85);
      });
    }, 80);
  };

  useEffect(() => {
    return () => handleEnd();
  }, []);

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Turntable Cabinet */}
      <div className="relative max-w-[500px] w-[90vw] bg-velvet border-2 border-brass/30 p-8 shadow-deep flex flex-col items-center">
        <h3 className="font-display text-xl text-parchment mb-2 text-shadow-neon-pink">MIDNIGHT TURNTABLE TUNER</h3>
        <p className="font-body text-xs text-mauve text-center mb-6">
          Drag the vinyl record with your cursor. Match the target speed of exactly <strong className="text-brass">33 RPM</strong> to align the audio tracks and reveal the secret channel.
        </p>

        {/* Speed Indicator */}
        <div className="flex justify-between w-full max-w-[280px] bg-noir/60 px-4 py-2 border border-mauve/20 rounded-md mb-6 font-data text-xs">
          <span className="text-mauve uppercase">Target: 33 RPM</span>
          <span className={unlocked ? 'text-mint font-bold animate-pulse' : 'text-smoke'}>
            Current: {rpm} RPM
          </span>
        </div>

        {/* Turntable Platter */}
        <div className="relative w-[280px] h-[280px] rounded-lg bg-[#3D251A] border-4 border-[#2A1810] shadow-inner flex items-center justify-center p-4">

          {/* Vinyl Record */}
          <div
            ref={recordRef}
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
            className={`w-[240px] h-[240px] rounded-full bg-noir border-4 border-zinc-900 shadow-deep relative cursor-grab select-none flex items-center justify-center active:cursor-grabbing ${isDragging.current ? '' : 'transition-transform'
              }`}
            style={{
              backgroundImage: 'repeating-radial-gradient(circle, #0F0F12, #0F0F12 2px, #1A1A22 3px, #1A1A22 4px)',
            }}
          >
            {/* Grooves reflections */}
            <div className="absolute inset-2 rounded-full border border-zinc-800/40" />
            <div className="absolute inset-10 rounded-full border border-zinc-800/20" />
            <div className="absolute inset-20 rounded-full border border-zinc-800/30" />

            {/* Record Label */}
            <div className="w-20 h-20 rounded-full bg-dusty-rose flex flex-col items-center justify-center relative border border-zinc-800/40">
              <span className="font-data text-[7px] text-noir font-bold tracking-widest uppercase">Eclipse</span>
              <span className="font-data text-[5px] text-noir/70 mt-0.5">EST. 1974</span>
              {/* Spindle hole */}
              <div className="w-3 h-3 rounded-full bg-[#3D251A] mt-1.5 border border-zinc-900/60" />
            </div>
          </div>

          {/* Tonearm */}
          <div
            className="absolute top-2 right-4 w-4 h-24 origin-top transition-transform duration-700 pointer-events-none"
            style={{
              transform: rpm > 0 ? 'rotate(22deg)' : 'rotate(0deg)',
            }}
          >
            <div className="w-1 h-20 bg-zinc-400 mx-auto shadow-md" />
            <div className="w-3 h-6 bg-zinc-600 rounded-sm mx-auto -mt-1 border border-zinc-500" />
          </div>
        </div>

        {/* Unlock feedback */}
        {unlocked && (
          <div className="mt-6 p-3 bg-mint/10 border border-mint/20 text-center w-full">
            <span className="font-data text-[10px] text-mint uppercase tracking-wider block">✓ Success: Secret Unlocked</span>
            <p className="font-data text-xs text-smoke mt-1 font-semibold leading-relaxed">
              "The coordinates lead to: 25.7617°N, 80.1918°W — Miami Beach, 1974."
            </p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider"
        >
          Leave Record Player
        </button>
      </div>
    </div>
  );
}
