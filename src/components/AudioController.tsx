import React from 'react';
import { useAudio } from '@/contexts/AudioContext';

const AudioController: React.FC = () => {
  const {
    isPlaying, currentSoundscape, volume, isExpanded,
    togglePlay, setVolume, toggleExpanded, playSoundscape,
  } = useAudio();

  const soundscapeLabels: Record<string, string> = {
    'rain': 'Midnight Rain',
    'jazz': 'Lobby Jazz',
    'dark-synth': 'Dark Synth',
    'sunset-lounge': 'Sunset Lounge',
    'smoke-drift': 'Smoke Drift',
    'rain-ocean': 'Tropical Rain',
    'penthouse': 'Penthouse',
    'none': 'Silence',
  };

  const scapes: { id: string; icon: string }[] = [
    { id: 'rain', icon: 'M10 14c0-2 1.5-3.5 3-3.5S16 12 16 14c0 2-1.5 3-3 3h-2c-1 0-1-1-1-3z M8 16c0-1.5 1-2.5 2-2.5' },
    { id: 'jazz', icon: 'M12 4v8M9 7l3-3 3 3M8 16c0 2 2 3 4 3s4-1 4-3' },
    { id: 'dark-synth', icon: 'M4 12h2M10 8h2M16 12h2M4 12c2-4 4-2 6-6s4 2 6-2' },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {isExpanded ? (
        <div className="w-[220px] bg-velvet border border-brass/40 shadow-deep p-4 transition-all duration-400">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <span className="font-data text-[10px] uppercase text-brass tracking-wider">Sound System</span>
            <button onClick={toggleExpanded} className="text-smoke/60 hover:text-smoke text-lg leading-none">&times;</button>
          </div>

          {/* VU meter */}
          <div className="flex gap-1 mb-3 justify-center">
            {[0, 1].map(ch => (
              <div key={ch} className="flex gap-0.5 items-end h-6">
                {[0, 1, 2, 3, 4].map(i => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-sm transition-all duration-200 ${
                      isPlaying ? 'bg-dusty-rose animate-vu-meter' : 'bg-mauve/30'
                    }`}
                    style={{
                      height: isPlaying ? `${20 + Math.random() * 60}%` : '20%',
                      animationDelay: `${ch * 0.1 + i * 0.05}s`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Track info */}
          <div className="mb-3">
            <div className="font-body text-xs text-smoke/70 truncate">
              {soundscapeLabels[currentSoundscape] || 'Silence'}
            </div>
            <div className="w-full h-0.5 bg-mauve/30 mt-1">
              <div
                className="h-full bg-brass transition-all duration-1000"
                style={{ width: isPlaying ? `${60 + Math.random() * 40}%` : '0%' }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-9 h-9 brass-metallic flex items-center justify-center shadow-brass active:shadow-inset-btn transition-shadow"
            >
              {isPlaying ? (
                <svg width="10" height="12" viewBox="0 0 10 12"><rect x="0" y="0" width="3" height="12" fill="#0D0B0E" /><rect x="7" y="0" width="3" height="12" fill="#0D0B0E" /></svg>
              ) : (
                <svg width="10" height="12" viewBox="0 0 10 12"><polygon points="0,0 10,6 0,12" fill="#0D0B0E" /></svg>
              )}
            </button>

            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={e => setVolume(parseFloat(e.target.value))}
              className="flex-1 h-0.5 appearance-none bg-mauve/30 outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:brass-metallic [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:hover:scale-125 transition-transform"
            />
          </div>

          {/* Soundscape selector */}
          <div className="flex gap-2 mt-3 justify-center">
            {scapes.map(s => (
              <button
                key={s.id}
                onClick={() => playSoundscape(s.id as any)}
                className={`w-7 h-7 flex items-center justify-center border transition-colors ${
                  currentSoundscape === s.id
                    ? 'border-brass text-dusty-rose'
                    : 'border-mauve/40 text-mauve/50 hover:text-mauve'
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <circle cx="10" cy="8" r="3" />
                  <path d="M6 14c0-2 2-3 4-3s4 1 4 3" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button
          onClick={toggleExpanded}
          className="w-11 h-11 brass-metallic flex items-center justify-center shadow-brass hover:shadow-lg transition-all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0D0B0E" strokeWidth="2">
            {isPlaying ? (
              <>
                <path d="M4 8c0-1 1-2 2-2M4 12h0M4 16c0 1 1 2 2 2" className="animate-pulse" />
                <path d="M8 6c0-1 1-2 2-2M8 12h0M8 18c0 1 1 2 2 2" className="animate-pulse" style={{ animationDelay: '0.1s' }} />
                <path d="M12 4c0-1 1-2 2-2M12 12h0M12 20c0 1 1 2 2 2" className="animate-pulse" style={{ animationDelay: '0.2s' }} />
              </>
            ) : (
              <>
                <polygon points="6,4 18,12 6,20" />
                <path d="M18 6v12" />
              </>
            )}
          </svg>
        </button>
      )}
    </div>
  );
};

export default AudioController;
