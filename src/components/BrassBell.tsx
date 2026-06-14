import React, { useState, useCallback, useRef } from 'react';
import { useAudio } from '@/contexts/AudioContext';
import { useToast } from '@/contexts/ToastContext';

const WELCOME_MESSAGES = [
  'Welcome to the Eclipse.',
  'Your room awaits.',
  'The night is young.',
  "We've been expecting you.",
];

const BrassBell: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const [ringing, setRinging] = useState(false);
  const ringTimestamps = useRef<number[]>([]);
  const { playSFX } = useAudio();
  const { showToast } = useToast();

  const handleClick = useCallback(() => {
    if (ringing) return;
    setRinging(true);
    playSFX('bell');

    // Track rapid rings for easter egg
    const now = Date.now();
    ringTimestamps.current = ringTimestamps.current.filter(t => now - t < 10000);
    ringTimestamps.current.push(now);

    const recentRings = ringTimestamps.current.length;
    if (recentRings >= 3) {
      showToast('The concierge will see you now.');
      ringTimestamps.current = [];
    } else {
      const msg = WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)];
      showToast(msg);
    }

    setTimeout(() => setRinging(false), 600);
  }, [ringing, playSFX, showToast]);

  return (
    <div
      className="relative cursor-pointer select-none"
      style={{ transform: `scale(${scale})` }}
      onClick={handleClick}
    >
      {/* Felt pad */}
      <div className="w-[100px] h-[10px] rounded-full bg-velvet/80 shadow-deep mx-auto" />
      
      {/* Bell base */}
      <div
        className="relative mx-auto"
        style={{
          width: '80px',
          height: '16px',
          background: 'linear-gradient(135deg, #C9A84C 0%, #E8D090 25%, #C9A84C 50%, #A08030 75%, #C9A84C 100%)',
          borderRadius: '50%',
          boxShadow: '0 4px 12px rgba(201, 168, 76, 0.3), 0 8px 20px rgba(0,0,0,0.4)',
          transform: ringing ? 'scaleY(0.95)' : 'scaleY(1)',
          transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* Dome */}
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2"
          style={{
            width: '60px',
            height: '40px',
            background: 'radial-gradient(ellipse at 50% 30%, #E8D090 0%, #C9A84C 40%, #A08030 100%)',
            borderRadius: '50% 50% 4px 4px',
            borderBottom: '1px solid #8B6914',
            transform: ringing ? 'scaleY(0.92)' : 'scaleY(1)',
            transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          {/* Button on top */}
          <div
            className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full"
            style={{
              background: '#C9A84C',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3), 0 1px 1px rgba(255,255,255,0.2)',
            }}
          />
        </div>
      </div>

      {/* Ring emanation */}
      {ringing && (
        <>
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 pointer-events-none"
              style={{
                borderColor: 'rgba(201, 168, 76, 0.4)',
                animation: `ringEmanate 0.8s ease-out ${i * 0.15}s forwards`,
              }}
            />
          ))}
        </>
      )}

      <style>{`
        @keyframes ringEmanate {
          from { width: 40px; height: 40px; opacity: 0.6; }
          to { width: 120px; height: 120px; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default React.memo(BrassBell);
