import React, { useState } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface TarotGameProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

interface TarotCard {
  name: string;
  meaning: string;
  symbol: string;
  color: string;
}

const TAROT_CARDS: TarotCard[] = [
  {
    name: 'The Star',
    symbol: '★',
    color: 'text-cyan-300',
    meaning: 'Hope, alignment, and guidance. The skies above the Penthouse hold the answer to your quest. Look through the telescope to align your thoughts.'
  },
  {
    name: 'The Moon',
    symbol: '☾',
    color: 'text-purple-400',
    meaning: 'Illusion, mystery, and dreams. Things in Hotel Eclipse are rarely as they seem. The smoke of the lounge is trying to show you a hidden room.'
  },
  {
    name: 'The Hermit',
    symbol: '⌛',
    color: 'text-yellow-600',
    meaning: 'Inner reflection and wisdom. Seek the novelist in Room 101. His unfinished pages hold the history of this virtual sanctuary.'
  },
  {
    name: 'The Lovers',
    symbol: '♥',
    color: 'text-dusty-rose',
    meaning: 'Connections and harmony. Send a letter from the writing desk. The mailbox holds memories of partners long checked out.'
  },
  {
    name: 'The Wheel of Fortune',
    symbol: '❂',
    color: 'text-brass',
    meaning: 'Fate, luck, and change. Bold choices yield outcomes. Spin the roulette wheel in Room 077—luck favors the audacious soul.'
  },
  {
    name: 'The Fool',
    symbol: '♦',
    color: 'text-green-400',
    meaning: 'New beginnings, spontaneous journeys. You checked in with a pseudonymous ledger signature. Embrace your nature and wander.'
  }
];

export default function TarotGame({ onClose, onUnlock }: TarotGameProps) {
  const { playSFX } = useAudio();
  const [shuffled, setShuffled] = useState(false);
  const [reading, setReading] = useState<(TarotCard & { position: 'Past' | 'Present' | 'Future'; flipped: boolean })[]>([]);
  const [unlockedCount, setUnlockedCount] = useState(0);

  const handleShuffle = () => {
    playSFX('secret');
    const shuffledCards = [...TAROT_CARDS].sort(() => Math.random() - 0.5);
    const selected = [
      { ...shuffledCards[0], position: 'Past' as const, flipped: false },
      { ...shuffledCards[1], position: 'Present' as const, flipped: false },
      { ...shuffledCards[2], position: 'Future' as const, flipped: false }
    ];
    setReading(selected);
    setShuffled(true);
  };

  const handleFlip = (idx: number) => {
    if (reading[idx].flipped) return;

    playSFX('bell');
    const newReading = [...reading];
    newReading[idx].flipped = true;
    setReading(newReading);

    const nextCount = unlockedCount + 1;
    setUnlockedCount(nextCount);

    if (nextCount === 3) {
      playSFX('secret');
      onUnlock("Tarot Completed: Aligned past, present, and future. Stamp acquired: 'The Dreamer of Eclipse'.");
    }
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Crystal Ball Panel */}
      <div className="relative max-w-[500px] w-[90vw] bg-velvet border-2 border-electric-grape/30 p-8 shadow-deep flex flex-col items-center">
        <h3 className="font-display text-xl text-parchment mb-2 text-shadow-neon-purple">CRYSTAL BALL TAROT</h3>
        <p className="font-body text-xs text-mauve text-center mb-6">
          Look deep into the glowing crystal sphere to draw cards representing your Past, Present, and Future.
        </p>

        {!shuffled ? (
          // Crystal Ball Gazer
          <div
            onClick={handleShuffle}
            className="w-[180px] h-[180px] rounded-full cursor-pointer relative flex items-center justify-center group hover:scale-105 transition-transform"
            style={{
              background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.25) 0%, transparent 40%), radial-gradient(circle at 50% 50%, rgba(155,107,255,0.3) 0%, rgba(107,78,90,0.4) 60%, rgba(26,19,24,0.8) 100%)',
              boxShadow: '0 0 40px rgba(155, 107, 255, 0.25), inset 0 0 20px rgba(255,255,255,0.05)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-electric-grape/25 to-transparent rounded-full animate-pulse" />
            <span className="font-data text-[10px] text-brass uppercase tracking-widest text-center relative z-10 group-hover:text-smoke">
              Touch Sphere
            </span>
          </div>
        ) : (
          // Drawn Cards Grid
          <div className="w-full flex flex-col items-center">
            <div className="grid grid-cols-3 gap-4 w-full mb-6 justify-center">
              {reading.map((card, idx) => (
                <div key={card.position} className="flex flex-col items-center">
                  <span className="font-data text-[9px] text-mauve uppercase tracking-widest mb-1.5">{card.position}</span>

                  {/* Flip Card Container */}
                  <div
                    onClick={() => handleFlip(idx)}
                    className={`w-[100px] h-[145px] rounded-md border cursor-pointer select-none transition-all flex flex-col justify-between p-3 relative ${card.flipped
                        ? 'bg-[#150D19] border-electric-grape/50 shadow-neon-purple'
                        : 'bg-[#1A1318] border-mauve/30 hover:border-electric-grape/40'
                      }`}
                  >
                    {card.flipped ? (
                      // Card Front face
                      <div className="h-full flex flex-col justify-between">
                        <span className={`font-data text-2xl ${card.color}`}>{card.symbol}</span>
                        <div className="text-center">
                          <p className="font-display text-xs text-parchment font-semibold">{card.name}</p>
                          <div className="w-6 h-px bg-brass/30 mx-auto my-1" />
                        </div>
                        <span className="font-data text-[6px] text-mauve tracking-widest uppercase text-center">{card.position}</span>
                      </div>
                    ) : (
                      // Card Back face (Parchment pattern)
                      <div className="h-full border border-dashed border-mauve/25 rounded-sm flex items-center justify-center overflow-hidden bg-noir/40">
                        <span className="font-display text-xl text-mauve/20 select-none animate-pulse">◆</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Card details */}
            <div className="w-full bg-noir/60 border border-mauve/20 p-4 rounded-md min-h-[80px] text-center flex flex-col justify-center">
              {reading.some(c => c.flipped) ? (
                <div>
                  {reading.filter(c => c.flipped).map((c, i, arr) => {
                    const active = arr[arr.length - 1]; // Show the last flipped card
                    return (
                      <div key={active.name}>
                        <h4 className="font-display text-sm text-brass font-bold">{active.name}</h4>
                        <p className="font-data text-[10px] text-smoke mt-2 leading-relaxed">{active.meaning}</p>
                      </div>
                    );
                  })[0]}
                </div>
              ) : (
                <p className="font-data text-[10px] text-mauve uppercase tracking-wider">Click card to reveal reading</p>
              )}
            </div>

            <button
              onClick={handleShuffle}
              className="mt-4 px-4 py-1.5 border border-electric-grape/30 hover:bg-electric-grape/10 text-smoke font-data text-[10px] uppercase tracking-wider transition-colors"
            >
              Shuffle Again
            </button>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider"
        >
          Leave Crystal Ball
        </button>
      </div>
    </div>
  );
}
