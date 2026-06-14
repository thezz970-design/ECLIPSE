import React, { useState, useEffect, useRef } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface GrandfatherClockProps {
  onMidnight: () => void;
}

export default function GrandfatherClock({ onMidnight }: GrandfatherClockProps) {
  const { playSFX } = useAudio();
  const [isOpen, setIsOpen] = useState(false);
  const [time, setTime] = useState(new Date());

  // Custom manual time manipulation for the puzzle
  const [puzzleMode, setPuzzleMode] = useState(false);
  const [puzzleHour, setPuzzleHour] = useState(10); // Start at 10:15
  const [puzzleMinute, setPuzzleMinute] = useState(15);
  const [eventTriggered, setEventTriggered] = useState(false);
  const [flashing, setFlashing] = useState(false);

  // Sync real time if not in puzzle mode
  useEffect(() => {
    if (puzzleMode) return;
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, [puzzleMode]);

  const displayHour = puzzleMode ? puzzleHour : time.getHours();
  const displayMinute = puzzleMode ? puzzleMinute : time.getMinutes();

  // Hand rotation angles
  const hourAngle = ((displayHour % 12) * 30) + (displayMinute * 0.5);
  const minuteAngle = displayMinute * 6;

  const handleClockClick = () => {
    playSFX('click');
    setIsOpen(true);
    setPuzzleMode(true);
  };

  const handleAdjustTime = (hChange: number, mChange: number) => {
    if (eventTriggered) return;
    playSFX('click');

    let newM = puzzleMinute + mChange;
    let newH = puzzleHour + hChange;

    if (newM >= 60) {
      newM = newM % 60;
      newH += 1;
    } else if (newM < 0) {
      newM = 60 + newM;
      newH -= 1;
    }

    if (newH >= 12) {
      newH = newH % 12;
    } else if (newH < 0) {
      newH = 12 + newH;
    }

    setPuzzleHour(newH);
    setPuzzleMinute(newM);

    // Check if set to exactly Midnight (12:00 or 0:00)
    if (newH === 0 && newM === 0) {
      triggerMidnightEvent();
    }
  };

  const triggerMidnightEvent = () => {
    setEventTriggered(true);
    playSFX('clock-chime');
    setFlashing(true);

    // Flash screen (eclipse)
    let flashes = 0;
    const flashInterval = setInterval(() => {
      setFlashing(prev => !prev);
      flashes++;
      if (flashes > 6) {
        clearInterval(flashInterval);
        setFlashing(false);
        setIsOpen(false);
        onMidnight();
      }
    }, 250);
  };

  return (
    <>
      {/* Small Clock next to Rack */}
      <div
        onClick={handleClockClick}
        className="group cursor-pointer flex flex-col items-center justify-between w-14 h-[180px] wood-grain-dark border border-brass/25 p-1.5 shadow-md relative"
        style={{
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8), 0 5px 15px rgba(0,0,0,0.5)',
        }}
      >
        {/* Clock Face Rim */}
        <div className="w-10 h-10 rounded-full border border-brass/55 flex items-center justify-center bg-[#FAF6EE] relative shadow-inner">
          {/* Hands */}
          <div className="absolute top-1/2 left-1/2 w-0.5 h-3 bg-noir origin-bottom rounded-full -translate-x-1/2 -translate-y-full"
            style={{ transform: `translateX(-50%) translateY(-100%) rotate(${hourAngle}deg)` }} />
          <div className="absolute top-1/2 left-1/2 w-0.5 h-4.5 bg-zinc-650 origin-bottom rounded-full -translate-x-1/2 -translate-y-full"
            style={{ transform: `translateX(-50%) translateY(-100%) rotate(${minuteAngle}deg)` }} />
          <div className="w-1 h-1 rounded-full bg-brass z-10" />
        </div>

        {/* Pendulum Case Window */}
        <div className="w-7 h-[110px] bg-noir/85 border border-zinc-800 rounded-sm flex items-start justify-center p-1 overflow-hidden relative">
          {/* Swinging Brass Pendulum */}
          <div
            className="w-1 bg-[#C9A84C]/80 origin-top flex flex-col items-center"
            style={{
              height: '80px',
              animation: 'clockSwing 1.8s ease-in-out infinite',
            }}
          >
            <div className="w-4 h-4 rounded-full brass-metallic mt-16 border border-brass" />
          </div>
        </div>

        {/* Ticker note */}
        <span className="font-data text-[6px] text-brass uppercase mt-1 tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Calibrate</span>
      </div>

      {/* Clock Calibration Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[280] flex items-center justify-center">
          {/* Flashing screen for eclipse */}
          {flashing && (
            <div className="fixed inset-0 bg-white/30 z-[320] pointer-events-none" />
          )}

          <div className="absolute inset-0 bg-noir/85 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

          {/* Mahogany Cabinet */}
          <div className="relative max-w-[380px] w-[90vw] bg-[#1C0F0A] border-[8px] border-[#3D1F16] p-6 shadow-deep flex flex-col items-center"
            style={{
              boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8), 0 20px 50px rgba(0,0,0,0.7)',
            }}>

            <h3 className="font-display text-base text-brass text-shadow-neon-pink tracking-widest uppercase mb-1">GRANDFATHER CLOCK</h3>
            <p className="font-body text-[10px] text-mauve uppercase tracking-widest mb-6">Chronometer Alignment</p>

            {/* Giant Clock Face */}
            <div className="w-[180px] h-[180px] rounded-full border-4 border-brass/55 bg-[#FAF6EE] flex items-center justify-center relative shadow-inner mb-6">
              {/* Numbers */}
              {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x = Math.sin(angle) * 72;
                const y = -Math.cos(angle) * 72;
                return (
                  <span
                    key={n}
                    className="absolute font-data text-xs text-noir font-bold select-none"
                    style={{ transform: `translate(${x}px, ${y}px)` }}
                  >
                    {n}
                  </span>
                );
              })}

              {/* Large Hands */}
              <div
                className="absolute top-1/2 left-1/2 w-1.5 h-12 bg-noir origin-bottom rounded-full"
                style={{
                  transform: `translate(-50%, -100%) rotate(${hourAngle}deg)`,
                  transformOrigin: 'bottom center',
                  transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
                }}
              />
              <div
                className="absolute top-1/2 left-1/2 w-1 h-18 bg-zinc-650 origin-bottom rounded-full"
                style={{
                  transform: `translate(-50%, -100%) rotate(${minuteAngle}deg)`,
                  transformOrigin: 'bottom center',
                  transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
                }}
              />
              <div className="w-3.5 h-3.5 rounded-full bg-brass border border-brass-dark z-10 shadow-md" />
            </div>

            {/* Calibration Controls */}
            {eventTriggered ? (
              <div className="text-center py-4 bg-noir/40 border border-[#C9A84C]/20 w-full px-3">
                <p className="font-data text-xs text-brass uppercase animate-pulse tracking-widest font-semibold">MIDNIGHT ALIGNMENT TRIGGERED</p>
                <p className="font-body text-[9px] text-mauve mt-1 uppercase">Eclipse portal opening. Please wait...</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 w-full font-data text-[10px]">
                <p className="text-center text-mauve uppercase tracking-wider mb-1">Rotate Hands</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleAdjustTime(1, 0)}
                    className="py-2.5 bg-zinc-850 hover:bg-zinc-800 text-smoke border border-zinc-900 shadow-sm active:translate-y-0.5 rounded-sm"
                  >
                    Hour +1h
                  </button>
                  <button
                    onClick={() => handleAdjustTime(0, 15)}
                    className="py-2.5 bg-zinc-850 hover:bg-zinc-800 text-smoke border border-zinc-900 shadow-sm active:translate-y-0.5 rounded-sm"
                  >
                    Minute +15m
                  </button>
                </div>
                <div className="bg-noir/50 px-4 py-2 border border-mauve/10 text-center rounded-sm">
                  <span className="text-mauve tracking-wider uppercase">CURRENT CALIBRATION: </span>
                  <span className="text-brass font-bold tracking-[0.15em] ml-2">
                    {String(displayHour).padStart(2, '0')}:{String(displayMinute).padStart(2, '0')}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={() => setIsOpen(false)}
              disabled={eventTriggered}
              className="mt-6 font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider transition-colors disabled:opacity-30"
            >
              Close Clock Face
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes clockSwing {
          0%, 100% { transform: rotate(-10deg); }
          50% { transform: rotate(10deg); }
        }
      `}</style>
    </>
  );
}
