import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

export type SoundscapeName = 
  | 'rain' 
  | 'jazz' 
  | 'dark-synth' 
  | 'sunset-lounge' 
  | 'smoke-drift' 
  | 'rain-ocean' 
  | 'penthouse' 
  | 'neon-arcade' 
  | 'writers-rain' 
  | 'lobby'
  | 'tape-sunset'
  | 'tape-neon'
  | 'tape-jazz'
  | 'void-room'
  | 'none';

interface SoundscapeConfig {
  musicUrl?: string;
  ambientUrl?: string;
}

const SOUNDSCAPES: Record<SoundscapeName, SoundscapeConfig> = {
  'rain': {
    ambientUrl: 'https://archive.org/download/rain-heavy-loud-loop/rain-heavy-loud-loop.mp3'
  },
  'jazz': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
  },
  'dark-synth': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  'sunset-lounge': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  'smoke-drift': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  },
  'rain-ocean': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    ambientUrl: 'https://archive.org/download/ambient-ocean-waves/ambient-ocean-waves.mp3'
  },
  'penthouse': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3'
  },
  'neon-arcade': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3'
  },
  'writers-rain': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
    ambientUrl: 'https://archive.org/download/rain-heavy-loud-loop/rain-heavy-loud-loop.mp3'
  },
  'lobby': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    ambientUrl: 'https://archive.org/download/ambient-ocean-waves/ambient-ocean-waves.mp3'
  },
  'tape-sunset': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
  },
  'tape-neon': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3'
  },
  'tape-jazz': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3'
  },
  'void-room': {
    musicUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3',
    ambientUrl: 'https://archive.org/download/rain-heavy-loud-loop/rain-heavy-loud-loop.mp3'
  },
  'none': {}
};

interface AudioContextType {
  isPlaying: boolean;
  currentSoundscape: SoundscapeName;
  volume: number;
  isExpanded: boolean;
  isReady: boolean;
  playSoundscape: (name: SoundscapeName) => void;
  togglePlay: () => void;
  setVolume: (v: number) => void;
  toggleExpanded: () => void;
  playSFX: (name: 'bell' | 'key' | 'dial' | 'needle' | 'secret' | 'click' | 'typewriter' | 'typewriter-bell' | 'wax-stamp' | 'cassette-insert' | 'cassette-eject' | 'terminal-dial' | 'receipt-tear' | 'clock-chime') => void;
}

const AudioCtx = createContext<AudioContextType | null>(null);

class AudioEngine {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  sfxGain: GainNode | null = null;
  initialized = false;

  // Dual HTML5 Audio elements
  musicAudio: HTMLAudioElement | null = null;
  ambientAudio: HTMLAudioElement | null = null;
  currentVolume = 0.5;

  init() {
    if (this.initialized) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.currentVolume * 0.4;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.ctx.destination);

      this.initialized = true;
    } catch (e) {
      console.error('Web Audio API not supported', e);
    }
  }

  setVolume(v: number) {
    this.currentVolume = v;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(v * 0.4, this.ctx.currentTime, 0.05);
    }
    if (this.musicAudio) this.musicAudio.volume = v;
    if (this.ambientAudio) this.ambientAudio.volume = v * 0.8;
  }

  stopCurrent() {
    if (this.musicAudio) {
      this.fadeOutAndStop(this.musicAudio);
      this.musicAudio = null;
    }
    if (this.ambientAudio) {
      this.fadeOutAndStop(this.ambientAudio);
      this.ambientAudio = null;
    }
  }

  fadeOutAndStop(audio: HTMLAudioElement) {
    let vol = audio.volume;
    const fadeInterval = setInterval(() => {
      vol -= 0.05;
      if (vol <= 0) {
        clearInterval(fadeInterval);
        audio.pause();
        audio.src = '';
      } else {
        audio.volume = Math.max(0, vol);
      }
    }, 50);
  }

  playTrack(url: string, type: 'music' | 'ambient') {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0; // Fade in

    if (type === 'music') {
      if (this.musicAudio) this.fadeOutAndStop(this.musicAudio);
      this.musicAudio = audio;
    } else {
      if (this.ambientAudio) this.fadeOutAndStop(this.ambientAudio);
      this.ambientAudio = audio;
    }

    audio.play().then(() => {
      // Fade in
      let vol = 0;
      const targetVol = type === 'music' ? this.currentVolume : this.currentVolume * 0.8;
      const fadeInterval = setInterval(() => {
        vol += 0.05;
        if (vol >= targetVol) {
          clearInterval(fadeInterval);
          audio.volume = targetVol;
        } else {
          audio.volume = vol;
        }
      }, 50);
    }).catch(err => {
      console.warn('Playback blocked or failed', err);
    });
  }

  pause() {
    if (this.musicAudio) this.musicAudio.pause();
    if (this.ambientAudio) this.ambientAudio.pause();
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.musicAudio) this.musicAudio.play().catch(() => {});
    if (this.ambientAudio) this.ambientAudio.play().catch(() => {});
  }

  // Pure Web Audio Physical Synthesis for high quality Sound Effects
  playBellSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    // Physical chime model: fundamental 880Hz + inharmonic overtones
    const partials = [
      { f: 880, a: 0.3, d: 1.2 },
      { f: 880 * 1.5, a: 0.15, d: 0.9 },
      { f: 880 * 1.9, a: 0.1, d: 0.7 },
      { f: 880 * 2.2, a: 0.08, d: 0.5 },
      { f: 880 * 2.6, a: 0.05, d: 0.3 }
    ];

    partials.forEach(p => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = p.f;

      gain.gain.setValueAtTime(0, now);
      // Bell strike
      gain.gain.linearRampToValueAtTime(p.a, now + 0.005);
      // Ring decay
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.d);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + p.d);
    });
  }

  playKeySFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // Latch spring snap
    const snapOsc = this.ctx.createOscillator();
    const snapFilter = this.ctx.createBiquadFilter();
    const snapGain = this.ctx.createGain();

    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(250, now);
    snapOsc.frequency.exponentialRampToValueAtTime(80, now + 0.08);

    snapFilter.type = 'bandpass';
    snapFilter.frequency.value = 1200;
    snapFilter.Q.value = 4.0;

    snapGain.gain.setValueAtTime(0.3, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    snapOsc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(this.sfxGain);

    snapOsc.start(now);
    snapOsc.stop(now + 0.1);

    // Metallic key clink
    const clinkOsc = this.ctx.createOscillator();
    const clinkGain = this.ctx.createGain();
    clinkOsc.type = 'sine';
    clinkOsc.frequency.setValueAtTime(2400, now);
    clinkOsc.frequency.setValueAtTime(3100, now + 0.02);

    clinkGain.gain.setValueAtTime(0, now);
    clinkGain.gain.linearRampToValueAtTime(0.06, now + 0.002);
    clinkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    clinkOsc.connect(clinkGain);
    clinkGain.connect(this.sfxGain);

    clinkOsc.start(now);
    clinkOsc.stop(now + 0.06);
  }

  playSecretSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    // Shimmering Cmaj9 arpeggio: C4, E4, G4, B4, D5, G5
    const notes = [261.63, 329.63, 392.00, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.09;
      const osc1 = this.ctx!.createOscillator();
      const osc2 = this.ctx!.createOscillator(); // detuned pair
      const gain = this.ctx!.createGain();

      osc1.type = 'sine';
      osc1.frequency.value = freq;
      osc2.type = 'sine';
      osc2.frequency.value = freq * 1.005;

      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(0.12, now + delay + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 1.2);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.sfxGain!);

      osc1.start(now + delay);
      osc2.start(now + delay);
      osc1.stop(now + delay + 1.3);
      osc2.stop(now + delay + 1.3);
    });
  }

  playTypewriterSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // 1. Crisp metal key click (high-pass filtered noise)
    const bufferSize = this.ctx.sampleRate * 0.04; // Very short
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    
    noise.start(now);

    // 2. Heavy mechanical thud (low-frequency resonance)
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.linearRampToValueAtTime(70, now + 0.04);

    thudGain.gain.setValueAtTime(0.15, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    thud.connect(thudGain);
    thudGain.connect(this.sfxGain);

    thud.start(now);
    thud.stop(now + 0.05);
  }

  playTypewriterBellSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // High pitched metallic ding
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, now);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.9);
  }

  playWaxStampSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // Squelching thud sound
    const thudOsc = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thudOsc.type = 'triangle';
    thudOsc.frequency.setValueAtTime(90, now);
    thudOsc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

    thudGain.gain.setValueAtTime(0.35, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    thudOsc.connect(thudGain);
    thudGain.connect(this.sfxGain);

    thudOsc.start(now);
    thudOsc.stop(now + 0.15);

    // Friction sound (low pass filtered noise)
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.12, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    
    noise.start(now);
  }

  playCassetteInsertSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    const slideOsc = this.ctx.createOscillator();
    const slideGain = this.ctx.createGain();
    slideOsc.type = 'triangle';
    slideOsc.frequency.setValueAtTime(120, now);
    slideOsc.frequency.linearRampToValueAtTime(180, now + 0.1);
    
    slideGain.gain.setValueAtTime(0.08, now);
    slideGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    
    slideOsc.connect(slideGain);
    slideGain.connect(this.sfxGain);
    slideOsc.start(now);
    slideOsc.stop(now + 0.11);
    
    this.playKeySFX();
  }

  playCassetteEjectSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    const popOsc = this.ctx.createOscillator();
    const popGain = this.ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(90, now);
    popOsc.frequency.exponentialRampToValueAtTime(30, now + 0.15);
    
    popGain.gain.setValueAtTime(0.2, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    
    popOsc.connect(popGain);
    popGain.connect(this.sfxGain);
    popOsc.start(now);
    popOsc.stop(now + 0.16);
  }

  playTerminalDialSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(697, now);
    osc1.frequency.setValueAtTime(770, now + 0.10);
    osc1.frequency.setValueAtTime(852, now + 0.20);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1209, now);
    osc2.frequency.setValueAtTime(1336, now + 0.10);
    osc2.frequency.setValueAtTime(1477, now + 0.20);
    
    gain.gain.setValueAtTime(0.10, now);
    gain.gain.setValueAtTime(0, now + 0.30);
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.30);
    osc2.stop(now + 0.30);
    
    const bufferSize = this.ctx.sampleRate * 0.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0, now + 0.30);
    noiseGain.gain.linearRampToValueAtTime(0.12, now + 0.35);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.70);
    
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    
    noise.start(now + 0.30);
    noise.stop(now + 0.70);
  }

  playReceiptTearSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    const bufferSize = this.ctx.sampleRate * 0.18;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3500;
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    
    noise.start(now);
    noise.stop(now + 0.18);
  }

  playClockChimeSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    
    const notes = [95, 142.5, 199.5, 256.5, 323];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.22 / (idx + 1.0), now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
      
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      
      osc.start(now);
      osc.stop(now + 3.1);
    });
  }
}

const engine = new AudioEngine();

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSoundscape, setCurrentSoundscape] = useState<SoundscapeName>('none');
  const [volume, setVolState] = useState(0.5);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const initAudio = () => {
      engine.init();
      if (engine.ctx) {
        engine.ctx.resume();
      }
      setIsReady(true);
      document.removeEventListener('click', initAudio);
    };
    document.addEventListener('click', initAudio, { once: true });
    return () => document.removeEventListener('click', initAudio);
  }, []);

  // Play soundscape whenever it changes and we are ready
  useEffect(() => {
    if (!isReady) return;

    if (currentSoundscape === 'none') {
      engine.stopCurrent();
      setIsPlaying(false);
      return;
    }

    engine.stopCurrent();
    const config = SOUNDSCAPES[currentSoundscape];
    if (config.musicUrl) {
      engine.playTrack(config.musicUrl, 'music');
    }
    if (config.ambientUrl) {
      engine.playTrack(config.ambientUrl, 'ambient');
    }
    setIsPlaying(true);
  }, [currentSoundscape, isReady]);

  const playSoundscape = useCallback((name: SoundscapeName) => {
    setCurrentSoundscape(name);
  }, []);

  const togglePlay = useCallback(() => {
    if (!isReady) return;
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
    } else {
      if (currentSoundscape !== 'none') {
        engine.resume();
        setIsPlaying(true);
      }
    }
  }, [isPlaying, currentSoundscape, isReady]);

  const setVolume = useCallback((v: number) => {
    setVolState(v);
    engine.setVolume(v);
  }, []);

  const toggleExpanded = useCallback(() => setIsExpanded(prev => !prev), []);

  const playSFX = useCallback((name: 'bell' | 'key' | 'dial' | 'needle' | 'secret' | 'click' | 'typewriter' | 'typewriter-bell' | 'wax-stamp' | 'cassette-insert' | 'cassette-eject' | 'terminal-dial' | 'receipt-tear' | 'clock-chime') => {
    if (!isReady) return;
    switch (name) {
      case 'bell': engine.playBellSFX(); break;
      case 'key': engine.playKeySFX(); break;
      case 'secret': engine.playSecretSFX(); break;
      case 'typewriter': engine.playTypewriterSFX(); break;
      case 'typewriter-bell': engine.playTypewriterBellSFX(); break;
      case 'wax-stamp': engine.playWaxStampSFX(); break;
      case 'cassette-insert': engine.playCassetteInsertSFX(); break;
      case 'cassette-eject': engine.playCassetteEjectSFX(); break;
      case 'terminal-dial': engine.playTerminalDialSFX(); break;
      case 'receipt-tear': engine.playReceiptTearSFX(); break;
      case 'clock-chime': engine.playClockChimeSFX(); break;
      default: engine.playKeySFX(); break;
    }
  }, [isReady]);

  return (
    <AudioCtx.Provider value={{
      isPlaying, currentSoundscape, volume, isExpanded, isReady,
      playSoundscape, togglePlay, setVolume, toggleExpanded, playSFX,
    }}>
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error('useAudio must be used within AudioProvider');
  return ctx;
}
