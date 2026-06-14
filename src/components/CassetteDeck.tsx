import React, { useState } from 'react';
import { useAudio } from '@/contexts/AudioContext';
import type { SoundscapeName } from '@/contexts/AudioContext';

interface Tape {
  id: SoundscapeName;
  title: string;
  labelColor: string;
  artist: string;
}

const TAPES: Tape[] = [
  { id: 'lobby', title: 'ECLIPSE LOBBY CORE', labelColor: '#D4849A', artist: 'Atmospheric Waves' },
  { id: 'tape-sunset', title: 'SUNSET DRIFT 1974', labelColor: '#E8913A', artist: 'The Beach Boys Lofi' },
  { id: 'tape-neon', title: 'NEON CHRONICLES', labelColor: '#9B6BFF', artist: 'Miami Synth Wave' },
  { id: 'tape-jazz', title: '3 AM JAZZ CLIQUE', labelColor: '#7DD3C0', artist: 'The Saxophone Trio' },
];

export default function CassetteDeck() {
  const { currentSoundscape, playSoundscape, isPlaying, togglePlay, playSFX } = useAudio();
  const [trayOpen, setTrayOpen] = useState(false);
  
  // Find which tape matches the currently active soundscape
  const currentTape = TAPES.find(t => t.id === currentSoundscape);
  const activeTapeInserted = !!currentTape;

  const handleEject = () => {
    playSFX('cassette-eject');
    setTrayOpen(prev => !prev);
  };

  const handleInsertTape = (tape: Tape) => {
    playSFX('cassette-insert');
    playSoundscape(tape.id);
    setTrayOpen(false);
  };

  return (
    <div className="relative max-w-[280px] w-full bg-[#1A110D] border-4 border-[#2E1F1A] p-4 shadow-deep rounded-sm"
      style={{
        boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8), 0 10px 25px rgba(0,0,0,0.6)',
      }}>
      
      {/* Title */}
      <div className="flex justify-between items-center mb-3">
        <span className="font-data text-[8px] text-brass uppercase tracking-widest font-bold">CASSETTE RECORDER</span>
        <div className="flex gap-1">
          <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-red-500 animate-pulse' : 'bg-red-950'}`} />
          <div className={`w-1.5 h-1.5 rounded-full ${activeTapeInserted ? 'bg-mint' : 'bg-zinc-800'}`} />
        </div>
      </div>

      {/* Cassette Slot / Tape Window */}
      <div className="relative w-full h-[110px] bg-zinc-950 border border-zinc-800 rounded-sm overflow-hidden flex items-center justify-center p-2 shadow-inner">
        {activeTapeInserted ? (
          <div className="relative w-full h-full bg-zinc-900 border border-zinc-950 p-2 flex flex-col justify-between rounded-sm shadow-md transition-all duration-300">
            {/* Tape Label */}
            <div className="h-6 w-full flex items-center px-2 text-[8px] font-bold text-noir font-data uppercase tracking-wider rounded-sm select-none"
              style={{ background: currentTape.labelColor }}>
              <span className="truncate">{currentTape.title}</span>
            </div>

            {/* Reels Window */}
            <div className="flex justify-around items-center h-10 w-32 bg-zinc-950 border border-zinc-900/60 rounded-md mx-auto relative px-3">
              {/* Spindle Reels */}
              {[0, 1].map(i => (
                <div
                  key={i}
                  className="w-7 h-7 rounded-full border-2 border-dashed border-zinc-650 flex items-center justify-center relative bg-zinc-900 shadow-inner"
                  style={{
                    animation: isPlaying ? 'cassetteSpin 3s linear infinite' : 'none',
                  }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-brass/35" />
                  {/* Spindle spikes */}
                  {[0, 1, 2, 3].map(s => (
                    <div key={s} className="absolute top-1/2 left-1/2 w-4 h-0.5 bg-zinc-650/40 origin-left" style={{ transform: `translate(-50%, -50%) rotate(${s * 45}deg)` }} />
                  ))}
                </div>
              ))}
            </div>

            {/* Tape footer */}
            <div className="flex justify-between items-center text-[7px] font-data text-zinc-500 uppercase tracking-widest px-1">
              <span>NR-1974</span>
              <span>{currentTape.artist}</span>
            </div>
          </div>
        ) : (
          <span className="font-data text-[8px] text-zinc-700 tracking-widest uppercase">No Tape Inserted</span>
        )}

        {/* Ejected Tray Overlay */}
        {trayOpen && (
          <div className="absolute inset-0 bg-[#0F0B09]/95 z-20 p-2 border border-[#C9A84C]/20 flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex justify-between items-center mb-1.5 border-b border-zinc-800 pb-1">
              <span className="font-data text-[7px] text-brass uppercase font-bold">Tape Library</span>
              <button onClick={() => setTrayOpen(false)} className="text-[9px] text-mauve hover:text-smoke">✕</button>
            </div>
            <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto">
              {TAPES.map(tape => (
                <button
                  key={tape.id}
                  onClick={() => handleInsertTape(tape)}
                  className="w-full text-left p-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-sm hover:border-[#C9A84C]/35 flex items-center gap-2 group transition-colors"
                >
                  <div className="w-2 h-4 rounded-sm transition-colors" style={{ backgroundColor: tape.labelColor }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-data text-[8px] text-smoke font-bold truncate group-hover:text-brass transition-colors">{tape.title}</p>
                    <p className="text-[6px] text-mauve uppercase truncate">{tape.artist}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Piano Deck Keys Controls */}
      <div className="grid grid-cols-4 gap-1.5 mt-4">
        {/* Play Key */}
        <button
          onClick={() => { playSFX('click'); if (activeTapeInserted && !isPlaying) togglePlay(); }}
          disabled={!activeTapeInserted}
          className={`h-7 rounded-sm flex items-center justify-center border transition-all ${
            isPlaying ? 'bg-zinc-950 border-zinc-950 translate-y-0.5 shadow-none' : 'bg-zinc-850 hover:bg-zinc-800 border-zinc-900 shadow-md active:translate-y-0.5'
          } disabled:opacity-30`}
        >
          <span className="font-data text-[7px] text-smoke font-bold uppercase tracking-wider">Play</span>
        </button>

        {/* Stop Key */}
        <button
          onClick={() => { playSFX('click'); if (isPlaying) togglePlay(); }}
          disabled={!isPlaying}
          className={`h-7 rounded-sm flex items-center justify-center border transition-all ${
            !isPlaying ? 'bg-zinc-950 border-zinc-950 translate-y-0.5 shadow-none' : 'bg-zinc-850 hover:bg-zinc-800 border-zinc-900 shadow-md active:translate-y-0.5'
          } disabled:opacity-30`}
        >
          <span className="font-data text-[7px] text-smoke font-bold uppercase tracking-wider">Stop</span>
        </button>

        {/* Eject Key */}
        <button
          onClick={handleEject}
          className="h-7 bg-[#4E2B1F]/30 hover:bg-[#4E2B1F]/50 border border-[#4E2B1F]/80 rounded-sm flex items-center justify-center text-rose-300 font-data text-[7px] font-bold uppercase tracking-wider shadow-md active:translate-y-0.5"
        >
          Eject
        </button>

        {/* Silence Key */}
        <button
          onClick={() => { playSFX('click'); playSoundscape('none'); }}
          disabled={currentSoundscape === 'none'}
          className="h-7 bg-zinc-850 hover:bg-zinc-800 border border-zinc-900 rounded-sm flex items-center justify-center text-smoke font-data text-[7px] font-bold uppercase tracking-wider shadow-md active:translate-y-0.5 disabled:opacity-30"
        >
          Mute
        </button>
      </div>

      <style>{`
        @keyframes cassetteSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
