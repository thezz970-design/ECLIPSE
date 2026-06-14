import React, { useState, useEffect, useRef } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface SimonSaysShellsProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

export default function SimonSaysShells({ onClose, onUnlock }: SimonSaysShellsProps) {
  const { playSFX, isReady } = useAudio();

  const [sequence, setSequence] = useState<number[]>([]);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'player-turn' | 'win' | 'lose'>('idle');
  const [activeShell, setActiveShell] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const isUnlocked = useRef(false);

  // Play notes using Web Audio API
  const playShellNote = (idx: number) => {
    if (!isReady) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const pitches = [261.63, 329.63, 392.00]; // C4, E4, G4 chord
    osc.type = 'sine';
    osc.frequency.value = pitches[idx];

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.7);

    setActiveShell(idx);
    setTimeout(() => setActiveShell(null), 300);
  };

  const handleStartGame = () => {
    setScore(0);
    setPlayerInput([]);
    const firstSeq = [Math.floor(Math.random() * 3)];
    setSequence(firstSeq);
    setGameState('playing');
    playSequence(firstSeq);
  };

  const playSequence = (seq: number[]) => {
    setGameState('playing');
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < seq.length) {
        playShellNote(seq[idx]);
        idx++;
      } else {
        clearInterval(interval);
        setGameState('player-turn');
        setPlayerInput([]);
      }
    }, 850);
  };

  const handleShellClick = (idx: number) => {
    if (gameState !== 'player-turn') return;

    playShellNote(idx);
    const newInputs = [...playerInput, idx];
    setPlayerInput(newInputs);

    // Verify inputs so far
    const currentStep = newInputs.length - 1;
    if (newInputs[currentStep] !== sequence[currentStep]) {
      // Failed!
      setGameState('lose');
      playSFX('key'); // error thud
      return;
    }

    if (newInputs.length === sequence.length) {
      // Completed current level
      const nextScore = score + 1;
      setScore(nextScore);

      if (nextScore >= 4) {
        // Won the game!
        setGameState('win');
        playSFX('secret');
        if (!isUnlocked.current) {
          isUnlocked.current = true;
          onUnlock('Simon Says Shells Completed! The shells sing in unison. Secret clue unlocked: "ECLIPSE-MINT-1976"');
        }
      } else {
        // Generate next sequence step
        setTimeout(() => {
          const nextSeq = [...sequence, Math.floor(Math.random() * 3)];
          setSequence(nextSeq);
          playSequence(nextSeq);
        }, 1000);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Game Cabinet */}
      <div className="relative max-w-[420px] w-[90vw] bg-[#0E1513] border-2 border-mint/30 p-8 shadow-deep flex flex-col items-center">
        <h3 className="font-display text-xl text-parchment mb-2 text-shadow-neon-pink">SINGING SHELLS</h3>
        <p className="font-body text-xs text-mauve text-center mb-6">
          Listen to the musical pattern played by the sea shells and repeat it. Complete <strong className="text-mint">Level 4</strong> to unlock the ocean's secret.
        </p>

        {/* Level and Score stats */}
        <div className="flex justify-between w-full max-w-[280px] bg-noir/70 border border-mint/20 px-4 py-2 text-xs font-data mb-6">
          <span className="text-mint font-semibold">LEVEL: {score + 1}/5</span>
          <span className="text-smoke">STATUS: {gameState.toUpperCase()}</span>
        </div>

        {/* Ocean Shells panel */}
        <div className="flex gap-8 justify-center items-end h-[100px] mb-8 w-full max-w-[280px]">
          {[0, 1, 2].map(idx => (
            <button
              key={idx}
              disabled={gameState !== 'player-turn'}
              onClick={() => handleShellClick(idx)}
              className={`w-16 rounded-t-full border border-mint/30 shadow-md relative transition-all duration-200 active:scale-95 ${idx === 0 ? 'h-[70px] bg-mint/5 hover:bg-mint/15' : idx === 1 ? 'h-[90px] bg-mint/10 hover:bg-mint/20' : 'h-[65px] bg-mint/8 hover:bg-mint/18'
                } ${activeShell === idx ? 'bg-mint/60 border-white scale-105 shadow-lg' : ''}`}
            >
              {/* Shell ribs */}
              <div className="absolute inset-x-2 top-2 bottom-0 border-l border-r border-dashed border-mint/30" />
              <div className="absolute inset-x-4 top-4 bottom-0 border-l border-r border-dashed border-mint/20" />
            </button>
          ))}
        </div>

        {/* Feedback states */}
        {gameState === 'idle' && (
          <button
            onClick={handleStartGame}
            className="w-full py-2.5 brass-metallic text-noir font-data text-xs uppercase tracking-wider font-bold shadow-brass hover:opacity-90 transition-opacity"
          >
            Start Listening
          </button>
        )}

        {gameState === 'lose' && (
          <div className="w-full text-center">
            <p className="font-data text-xs text-dusty-rose mb-3">You fell out of sync with the waves...</p>
            <button
              onClick={handleStartGame}
              className="w-full py-2.5 bg-mahogany/50 border border-mahogany text-smoke font-data text-xs uppercase tracking-wider hover:bg-mahogany/75 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {gameState === 'win' && (
          <div className="w-full text-center p-3 bg-mint/10 border border-mint/20">
            <span className="font-data text-[10px] text-mint uppercase tracking-wider block">✓ Challenge Completed</span>
            <p className="font-data text-xs text-smoke mt-1 font-semibold leading-relaxed">
              "ECLIPSE-MINT-1976"
            </p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider"
        >
          Leave Shell Rack
        </button>
      </div>
    </div>
  );
}
