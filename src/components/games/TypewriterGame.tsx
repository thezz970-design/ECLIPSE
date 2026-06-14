import React, { useState } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface TypewriterGameProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

export default function TypewriterGame({ onClose, onUnlock }: TypewriterGameProps) {
  const { playSFX } = useAudio();
  const [typedText, setTypedText] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [secretDiary, setSecretDiary] = useState('');

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Play mechanical click
    playSFX('typewriter');

    // Occasional bell ring
    if (e.key === ' ' || e.key === 'Enter') {
      playSFX('typewriter-bell');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setTypedText(val);

    // Check if the secret word ECLIPSE is typed anywhere in the text
    if (val.toUpperCase().includes('ECLIPSE') && !unlocked) {
      setUnlocked(true);
      playSFX('typewriter-bell');

      const diaryText = `
[NOVELIST'S LOGBOOK — ENTRY #43]
June 15, 1976.
The hotel has a ghost room, No. 000, hidden between the floors. The elevator sequence to reach it is Reception, Lobby, Room 104, Room 001. I suspect the concierge has been hiding the original blueprints in the archives. If you check in with the nature 'The Dreamer', you will hear the walls speak.
      `;
      setSecretDiary(diaryText);
      onUnlock("Novelist's Logbook Unlocked! Secret revealed: 'Ghost Room No. 000 elevator sequence: Reception, Lobby, Room 104, Room 001.'");
    }
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Typewriter cabinet */}
      <div className="relative max-w-[500px] w-[90vw] bg-[#221710] border-[10px] border-[#130B07] p-8 shadow-deep flex flex-col items-center"
        style={{
          boxShadow: 'inset 0 0 25px rgba(0,0,0,0.8), 0 20px 50px rgba(0,0,0,0.6)',
        }}>

        <h3 className="font-display text-xl text-brass mb-1 tracking-widest uppercase">THE NOVELIST'S TYPEWRITER</h3>
        <p className="font-body text-xs text-mauve text-center mb-6">
          Type on the paper below. The novelist wrote a secret password to reveal his hidden journal logs. Hint: The name of this hotel.
        </p>

        {/* Roller carriage and paper sheet */}
        <div className="w-full bg-[#110A07] border-4 border-[#1A100B] p-4 shadow-inner relative flex flex-col items-center">
          {/* Paper Roller cylinder */}
          <div className="w-[102%] h-7 bg-zinc-800 rounded-md border-y border-zinc-700 shadow-md mb-2 flex justify-between px-3 items-center">
            <div className="w-3 h-5 bg-zinc-600 rounded-sm" />
            <div className="w-20 h-2 bg-zinc-900 rounded-full" />
            <div className="w-3 h-5 bg-zinc-600 rounded-sm" />
          </div>

          {/* Sheet of paper */}
          <div className="w-full bg-parchment p-6 min-h-[180px] shadow-lg flex flex-col relative overflow-hidden"
            style={{
              backgroundImage: 'repeating-linear-gradient(180deg, transparent, transparent 24px, rgba(107,78,90,0.06) 24px, rgba(107,78,90,0.06) 25px)',
              boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05), 0 2px 10px rgba(0,0,0,0.1)'
            }}>

            {/* Ink ribbon line indicator */}
            <div className="absolute top-8 left-0 right-0 h-px bg-red-700/10 pointer-events-none" />

            {unlocked ? (
              // Secret diary log
              <pre className="font-data text-[10px] text-mahogany whitespace-pre-wrap leading-relaxed animate-in slide-in-from-bottom duration-700 font-semibold select-none">
                {secretDiary}
              </pre>
            ) : (
              // Typewriter Input area
              <textarea
                value={typedText}
                onKeyDown={handleKeyPress}
                onChange={handleChange}
                placeholder="Type here..."
                className="w-full flex-1 bg-transparent resize-none font-data text-xs text-mahogany placeholder-mauve/20 focus:outline-none leading-[25px] select-text"
              />
            )}
          </div>
        </div>

        {unlocked && (
          <div className="mt-4 p-2 bg-mint/10 border border-mint/20 text-center w-full">
            <span className="font-data text-[9px] text-mint uppercase tracking-wider block font-bold">✓ Logbook Chapter Restored</span>
          </div>
        )}

        <div className="flex gap-4 w-full mt-6">
          <button
            onClick={() => { setTypedText(''); setSecretDiary(''); setUnlocked(false); playSFX('click'); }}
            className="flex-1 py-2 bg-mahogany/45 border border-mahogany text-smoke font-data text-[10px] uppercase tracking-wider hover:bg-mahogany/65 transition-colors"
          >
            Insert Clean Sheet
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-zinc-800 border border-zinc-700 text-smoke font-data text-[10px] uppercase tracking-wider hover:bg-zinc-700 transition-colors"
          >
            Return to Room
          </button>
        </div>
      </div>
    </div>
  );
}
