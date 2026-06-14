import React, { useState } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface CocktailMixerProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

export default function CocktailMixer({ onClose, onUnlock }: CocktailMixerProps) {
  const { playSFX } = useAudio();

  // Ingredients in shaker (counts of parts)
  const [shaker, setShaker] = useState<Record<string, number>>({
    gin: 0,
    vermouth: 0,
    tonic: 0,
    lime: 0
  });

  const [shaking, setShaking] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  const colors: Record<string, string> = {
    gin: 'bg-blue-100/30 border-blue-200/40',
    vermouth: 'bg-yellow-100/20 border-yellow-200/30',
    tonic: 'bg-cyan-200/15 border-cyan-300/20',
    lime: 'bg-green-400/40 border-green-500/50'
  };

  const handleAdd = (ingredient: string) => {
    const totalParts = Object.values(shaker).reduce((a, b) => a + b, 0);
    if (totalParts >= 10 || shaking) return;

    playSFX('click');
    setShaker(prev => ({
      ...prev,
      [ingredient]: prev[ingredient] + 1
    }));
  };

  const handleReset = () => {
    if (shaking) return;
    playSFX('click');
    setShaker({ gin: 0, vermouth: 0, tonic: 0, lime: 0 });
    setResult(null);
  };

  const handleShake = () => {
    const totalParts = Object.values(shaker).reduce((a, b) => a + b, 0);
    if (totalParts === 0 || shaking) return;

    setShaking(true);
    setResult(null);
    playSFX('key'); // Shaker noise start click

    // Visual shake shaking interval
    let shakeCount = 0;
    const interval = setInterval(() => {
      if (shakeCount < 12) {
        playSFX('click');
        shakeCount++;
      } else {
        clearInterval(interval);
      }
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      setShaking(false);

      // Verify recipe ratio:
      // Target: 3 Gin, 1 Vermouth, 2 Tonic, 1 Lime
      const { gin, vermouth, tonic, lime } = shaker;
      const correctRatio = gin === 3 && vermouth === 1 && tonic === 2 && lime === 1;

      if (correctRatio) {
        playSFX('secret');
        setUnlocked(true);
        setResult("Delicious! The perfect Eclipse Special. The cool liquid unlocks a secret message: 'The bartender whispers: Dial the phone in Room 104 to 1974 for the founding records.'");
        onUnlock("Cocktail Mixed: mixed the Eclipse Special! Clue unlocked: 'Dial 1974 on the telephone in Room 104.'");
      } else {
        playSFX('key');
        if (totalParts < 5) {
          setResult("Too weak... It needs more substance. Empty the shaker and try again.");
        } else if (gin > 4) {
          setResult("Too strong! The gin completely overpowers the glass. Start over.");
        } else {
          setResult("The taste is off... The proportions don't balance correctly. Reset the shaker.");
        }
      }
    }, 1500);
  };

  const totalParts = Object.values(shaker).reduce((a, b) => a + b, 0);

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Mixer Panel */}
      <div className="relative max-w-[420px] w-[90vw] bg-[#111A16] border-2 border-mint/20 p-8 shadow-deep flex flex-col items-center">
        <h3 className="font-display text-xl text-parchment mb-2 text-shadow-neon-pink">ECLIPSE COCKTAIL MIXER</h3>
        <p className="font-body text-xs text-mauve text-center mb-6">
          Add parts of ingredients to mix the perfect <strong className="text-mint">Eclipse Special</strong>. Hint: 3 parts spirit, 1 part sweet, 2 parts bubble, 1 splash citrus.
        </p>

        {/* Shaker shaker fluid display */}
        <div className="relative w-[120px] h-[180px] bg-zinc-900 border-4 border-zinc-800 rounded-b-3xl shadow-inner overflow-hidden mb-6 flex flex-col-reverse p-1">
          {shaking && <div className="absolute inset-0 bg-zinc-700/30 animate-pulse border border-white/20" />}

          {/* Shaker liquid content rendering */}
          {Object.entries(shaker).map(([ing, count]) => {
            if (count === 0) return null;
            return (
              <div
                key={ing}
                className={`w-full rounded-sm border-t transition-all ${colors[ing]}`}
                style={{ height: `${count * 15}px` }}
              >
                <span className="font-data text-[7px] text-smoke opacity-60 px-2 leading-none uppercase">{ing} x{count}</span>
              </div>
            );
          })}

          {totalParts === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-center p-4">
              <span className="font-data text-[8px] text-mauve uppercase">Shaker Empty</span>
            </div>
          )}
        </div>

        {/* Ingredients controls */}
        <div className="grid grid-cols-2 gap-3 w-full mb-6 font-data text-[10px]">
          <button
            onClick={() => handleAdd('gin')}
            disabled={totalParts >= 10 || shaking}
            className="py-2.5 bg-blue-900/40 hover:bg-blue-900/60 border border-blue-900 text-smoke rounded-sm disabled:opacity-40 transition-colors"
          >
            Add Gin (+1)
          </button>
          <button
            onClick={() => handleAdd('vermouth')}
            disabled={totalParts >= 10 || shaking}
            className="py-2.5 bg-yellow-800/40 hover:bg-yellow-850/60 border border-yellow-800 text-smoke rounded-sm disabled:opacity-40 transition-colors"
          >
            Add Vermouth (+1)
          </button>
          <button
            onClick={() => handleAdd('tonic')}
            disabled={totalParts >= 10 || shaking}
            className="py-2.5 bg-cyan-900/40 hover:bg-cyan-900/60 border border-cyan-800 text-smoke rounded-sm disabled:opacity-40 transition-colors"
          >
            Add Tonic (+1)
          </button>
          <button
            onClick={() => handleAdd('lime')}
            disabled={totalParts >= 10 || shaking}
            className="py-2.5 bg-green-900/40 hover:bg-green-900/60 border border-green-800 text-smoke rounded-sm disabled:opacity-40 transition-colors"
          >
            Squeeze Lime (+1)
          </button>
        </div>

        {/* Shake & results */}
        {result && (
          <div className="p-3 bg-noir/70 border border-mauve/20 w-full mb-4 text-center">
            <p className="font-data text-[10px] text-smoke leading-relaxed">{result}</p>
          </div>
        )}

        <div className="flex gap-4 w-full">
          <button
            onClick={handleReset}
            disabled={shaking}
            className="flex-1 py-2 bg-mahogany/45 border border-mahogany text-smoke font-data text-[10px] uppercase tracking-wider hover:bg-mahogany/65 transition-colors disabled:opacity-40"
          >
            Empty Shaker
          </button>
          <button
            onClick={handleShake}
            disabled={totalParts === 0 || shaking}
            className="flex-1 py-2 bg-mint/20 border border-mint/40 text-mint font-data text-[10px] uppercase tracking-wider hover:bg-mint/35 transition-colors disabled:opacity-40"
          >
            {shaking ? 'Shaking...' : 'Shake & Serve'}
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-6 font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider"
        >
          Leave Bar Counter
        </button>
      </div>
    </div>
  );
}
