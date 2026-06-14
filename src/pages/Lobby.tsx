import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useGuest } from '@/contexts/GuestContext';
import { useInventory } from '@/contexts/InventoryContext';
import { useAudio } from '@/contexts/AudioContext';
import { useToast } from '@/contexts/ToastContext';
import VelvetTexture from '@/components/VelvetTexture';
import Navigation from '@/components/Navigation';
import BrassBell from '@/components/BrassBell';
import BrassKey from '@/components/BrassKey';
import { ROOMS } from '@/types';
import { getSessionSeed, seededRandom } from '@/lib/storage';
import LetterBox from '@/components/LetterBox';

// Palm leaf silhouettes (SVG)
const PalmLeaves: React.FC = React.memo(() => {
  const leaves = useMemo(() => {
    const rand = seededRandom(getSessionSeed());
    const isMobile = window.innerWidth < 768;
    const leafData = isMobile ? [
      // Mobile: fewer leaves
      { type: 1, x: 5, y: 2, w: 300, h: 350, blur: 3, opacity: 0.7 },
      { type: 3, x: 70, y: 5, w: 250, h: 300, blur: 2, opacity: 0.8 },
      { type: 1, x: 40, y: 0, w: 200, h: 250, blur: 0, opacity: 0.9 },
    ] : [
      // Desktop: full set
      { type: 1, x: 5, y: 2, w: 350, h: 400, blur: 3, opacity: 0.7 },
      { type: 2, x: 70, y: 5, w: 300, h: 350, blur: 3, opacity: 0.7 },
      { type: 3, x: 40, y: 0, w: 400, h: 380, blur: 3, opacity: 0.6 },
      { type: 1, x: 85, y: 8, w: 250, h: 300, blur: 3, opacity: 0.65 },
      { type: 2, x: 10, y: 10, w: 200, h: 280, blur: 1, opacity: 0.85 },
      { type: 3, x: 60, y: 5, w: 220, h: 250, blur: 1, opacity: 0.8 },
      { type: 1, x: 35, y: 15, w: 180, h: 220, blur: 1, opacity: 0.85 },
      { type: 3, x: -5, y: 5, w: 150, h: 250, blur: 0, opacity: 1 },
      { type: 1, x: 90, y: 10, w: 180, h: 200, blur: 0, opacity: 1 },
    ];
    return leafData.map(l => ({
      ...l,
      rotation: (rand() - 0.5) * 60,
      delay: rand() * 0.5,
    }));
  }, []);

  const leafPaths = [
    'M50,100 Q30,60 10,50 Q35,55 50,30 Q65,55 90,50 Q70,60 50,100Z',
    'M50,120 Q45,80 20,40 Q40,75 50,20 Q60,75 80,40 Q55,80 50,120Z',
    'M40,100 Q20,90 15,70 Q25,80 40,60 Q30,40 45,30 Q50,50 60,30 Q65,45 55,60 Q75,70 80,50 Q85,75 60,100Z',
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-[2] overflow-hidden">
      {leaves.map((leaf, i) => (
        <svg
          key={i}
          viewBox="0 0 100 130"
          className="absolute"
          style={{
            left: `${leaf.x}%`,
            top: `${leaf.y}%`,
            width: leaf.w,
            height: leaf.h,
            filter: leaf.blur > 0 ? `blur(${leaf.blur}px)` : undefined,
            opacity: leaf.opacity,
            transform: `rotate(${leaf.rotation}deg)`,
            animation: `leafFadeIn 1.5s cubic-bezier(0.22, 1, 0.36, 1) ${0.4 + i * 0.15}s both`,
          }}
        >
          <path d={leafPaths[leaf.type - 1]} fill="rgba(13, 11, 14, 0.9)" />
        </svg>
      ))}
      <style>{`
        @keyframes leafFadeIn {
          from { opacity: 0; transform: rotate(var(--rot, 0deg)) translateY(-30px); }
          to { opacity: var(--target-opacity, 0.8); transform: rotate(var(--rot, 0deg)) translateY(0); }
        }
      `}</style>
    </div>
  );
});

// Ambient particles
const AmbientParticles: React.FC = React.memo(() => {
  const particles = useMemo(() => {
    const rand = seededRandom(getSessionSeed() + 100);
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 8 : 25;
    return Array.from({ length: count }, () => ({
      x: rand() * 100,
      delay: rand() * 20,
      duration: 15 + rand() * 10,
      size: 1 + rand() * 2,
      color: ['rgba(212, 132, 154, 0.2)', 'rgba(155, 107, 255, 0.15)', 'rgba(232, 145, 58, 0.1)'][Math.floor(rand() * 3)],
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[3] overflow-hidden">
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            background: p.color,
            animation: `particleDrift ${p.duration}s linear ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
});

// Live ticker bar
const LiveTickerBar: React.FC = () => {
  const { guest } = useGuest();
  const { inventory } = useInventory();

  const messages = useMemo(() => {
    const msgs = [
      guest ? `Welcome to the Eclipse, ${guest.name.split(' ')[0]}` : 'Welcome to the Eclipse',
      `Room 001: The Penthouse — ${inventory['001']?.keysRemaining || 0} key${(inventory['001']?.keysRemaining || 0) !== 1 ? 's' : ''} remaining`,
      'Midnight jazz session in progress — Room 104',
      `${Object.values(inventory).reduce((s, i) => s + i.guestsInside, 0)} guests currently in residence`,
      'The night is young. The rooms are waiting.',
      'Room 077: Ocean Twilight — coral sunset at dusk',
      'Check-in available 24 hours. No exceptions.',
      `Local time: ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`,
    ];
    return [...msgs, ...msgs];
  }, [guest, inventory]);

  return (
    <div className="w-full h-9 bg-velvet/60 backdrop-blur-sm border-y border-mauve/10 overflow-hidden flex items-center">
      <div className="animate-ticker-scroll whitespace-nowrap hover:[animation-play-state:paused]">
        {messages.map((msg, idx) => (
          <span key={idx} className="font-data text-[11px] text-mauve/70 mx-4">
            {msg} <span className="text-brass mx-2">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// Key Station (individual key on rack)
const KeyStation: React.FC<{
  room: typeof ROOMS[0];
  angle: number;
  onInspect: () => void;
}> = ({ room, angle, onInspect }) => {
  const { getTicker, isOwned } = useInventory();
  const owned = isOwned(room.id);
  const ticker = getTicker(room.id);
  const inv = useInventory().inventory[room.id];
  const soldOut = inv?.keysRemaining === 0;

  return (
    <div
      className="flex flex-col items-center group cursor-pointer"
      onClick={onInspect}
    >
      {/* Room number plate */}
      <div className="brass-metallic w-12 h-5 flex items-center justify-center mb-2 relative">
        <span className="font-data text-[11px] text-noir font-bold" style={{ textShadow: '0 1px 0 rgba(255,255,255,0.15)' }}>
          {room.number}
        </span>
        {/* Screws */}
        <div className="absolute top-0.5 left-0.5 w-0.5 h-0.5 rounded-full bg-[#5C4A3A]" />
        <div className="absolute top-0.5 right-0.5 w-0.5 h-0.5 rounded-full bg-[#5C4A3A]" />
        <div className="absolute bottom-0.5 left-0.5 w-0.5 h-0.5 rounded-full bg-[#5C4A3A]" />
        <div className="absolute bottom-0.5 right-0.5 w-0.5 h-0.5 rounded-full bg-[#5C4A3A]" />
      </div>

      {/* Hook */}
      <div className="relative mb-1">
        <div
          className="w-3 h-5 group-hover:shadow-brass/50 transition-shadow"
          style={{
            borderLeft: '3px solid #C9A84C',
            borderBottom: '3px solid #C9A84C',
            borderRadius: '0 0 0 8px',
          }}
        />
        {/* Key hanging */}
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 transition-all duration-300 group-hover:-translate-y-1"
          style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
        >
          <BrassKey
            roomNumber={room.number}
            tagColor={room.tagColor}
            scale={0.85}
            rotate={0}
            owned={owned}
          />
        </div>
      </div>

      {/* Data panel */}
      <div
        className="w-[140px] bg-velvet/80 backdrop-blur-sm border border-mauve/20 p-2 mt-16 transition-colors duration-300 group-hover:border-opacity-60"
        style={{ '--hover-color': room.tagColor + '60' } as any}
      >
        <p className="font-body font-semibold text-[11px] text-smoke group-hover:transition-colors" style={{ '--hover-text': room.tagColor } as any}>
          {room.name}
        </p>
        <p className="font-data text-sm text-brass">${room.price.toFixed(2)}</p>
        <p className="font-data text-[9px] text-mauve mt-0.5">{ticker}</p>
        <div className="flex items-center gap-1 mt-1">
          <div
            className={`w-1.5 h-1.5 rounded-full ${owned ? 'bg-dusty-rose animate-pulse' : soldOut ? 'bg-dusty-rose' : 'bg-mint'
              }`}
          />
          <span className="font-data text-[8px] text-mauve">
            {owned ? 'Owned' : soldOut ? 'Sold Out' : 'Available'}
          </span>
        </div>
      </div>
    </div>
  );
};

// Key Inspector Modal
const KeyInspector: React.FC<{
  room: typeof ROOMS[0] | null;
  onClose: () => void;
  onPurchase: () => void;
}> = ({ room, onClose, onPurchase }) => {
  const { guest } = useGuest();
  const { isOwned, getTicker } = useInventory();
  const [purchasing, setPurchasing] = useState(false);
  const [purchased, setPurchased] = useState(false);
  const navigate = useNavigate();

  if (!room) return null;

  const owned = isOwned(room.id);
  const ticker = getTicker(room.id);

  const handlePurchase = () => {
    setPurchasing(true);
    setTimeout(() => {
      onPurchase();
      setPurchasing(false);
      setPurchased(true);
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/85 backdrop-blur-sm animate-in fade-in duration-400" />

      {/* Modal */}
      <div
        className="relative max-w-[640px] w-[90vw] bg-velvet border border-brass/20 p-8 md:p-12 shadow-deep animate-in zoom-in-95 duration-500"
        style={{ boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 60px ${room.tagColor}10` }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left - Key */}
          <div className="md:w-[45%] flex items-center justify-center">
            <div className="animate-[keyRotate_4s_ease-in-out_infinite]">
              <BrassKey roomNumber={room.number} tagColor={room.tagColor} scale={1.5} />
            </div>
          </div>

          {/* Right - Details */}
          <div className="md:w-[55%]">
            <p className="font-data text-5xl font-bold" style={{ color: room.tagColor }}>{room.number}</p>
            <h3 className="font-display text-2xl text-parchment mt-1">{room.name}</h3>
            <div className="w-16 h-px bg-brass/40 my-3" />
            <p className="font-body text-sm text-smoke/80 leading-relaxed">{room.description}</p>
            <p className="font-data text-[11px] text-mauve mt-3">{ticker}</p>
            <p className="font-data text-3xl text-brass mt-4">${room.price.toFixed(2)}</p>

            {/* CTA */}
            {owned || purchased ? (
              <button
                onClick={() => navigate(`/room/${room.id}`)}
                className="w-full h-12 bg-mint/20 border border-mint/40 font-body font-semibold text-xs uppercase text-mint tracking-wider mt-4 hover:bg-mint/30 transition-colors"
              >
                Enter Room →
              </button>
            ) : (
              <button
                onClick={handlePurchase}
                disabled={purchasing || !guest}
                className="w-full h-12 brass-metallic font-body font-semibold text-xs uppercase text-noir tracking-wider mt-4 shadow-brass hover:shadow-lg active:shadow-inset-btn transition-all disabled:opacity-40"
              >
                {purchasing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <span key={i} className="w-1 h-2 bg-noir animate-loader-square" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </span>
                    Securing...
                  </span>
                ) : !guest ? (
                  'Check In to Purchase'
                ) : (
                  'Purchase Key'
                )}
              </button>
            )}

            <button
              onClick={onClose}
              className="block w-full text-center font-data text-[10px] text-mauve hover:text-smoke mt-3 uppercase tracking-wider transition-colors"
            >
              Close
            </button>
          </div>
        </div>

        {purchased && (
          <div className="absolute top-3 right-3 w-12 h-12 rounded-full border border-dusty-rose/40 flex items-center justify-center">
            <span className="font-data text-[7px] text-dusty-rose uppercase text-center leading-none">Owned</span>
          </div>
        )}

        <style>{`
          @keyframes keyRotate {
            0%, 100% { transform: rotateY(-10deg); }
            50% { transform: rotateY(10deg); }
          }
        `}</style>
      </div>
    </div>
  );
};

// Main Lobby Page
const Lobby: React.FC = () => {
  const { guest, updateRoom } = useGuest();
  const { purchaseRoom } = useInventory();
  const { playSoundscape, playSFX } = useAudio();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedRoom, setSelectedRoom] = useState<typeof ROOMS[0] | null>(null);
  const [showInspector, setShowInspector] = useState(false);
  const [mailboxOpen, setMailboxOpen] = useState(false);
  const [animStage, setAnimStage] = useState(0);

  // Custom states for Clock
  const [room000Unlocked, setRoom000Unlocked] = useState(() => localStorage.getItem('room000_unlocked') === 'true');

  const visibleRooms = useMemo(() => {
    return ROOMS.filter(r => r.id !== '000' || room000Unlocked);
  }, [room000Unlocked]);

  const hasUnreadLetters = useMemo(() => {
    const stored = localStorage.getItem('eclipse_letters');
    if (!stored) return true;
    try {
      const parsed = JSON.parse(stored);
      return parsed.some((l: any) => !l.isRead && l.from !== guest?.name);
    } catch {
      return false;
    }
  }, [mailboxOpen, guest]);

  const keyAngles = useMemo(() => {
    return ROOMS.reduce((acc, room) => {
      const rand = seededRandom(getSessionSeed() + (Number(room.id) || 12));
      acc[room.id] = (rand() - 0.5) * 8;
      return acc;
    }, {} as Record<string, number>);
  }, []);

  useEffect(() => {
    playSoundscape('lobby');
    const stages = [0, 1, 2, 3, 4, 5, 6];
    stages.forEach((_, i) => {
      setTimeout(() => setAnimStage(i + 1), i * 200);
    });
    return () => { playSoundscape('none'); };
  }, [playSoundscape]);

  const handleInspect = useCallback((room: typeof ROOMS[0]) => {
    setSelectedRoom(room);
    setShowInspector(true);
    playSFX('key');
  }, [playSFX]);

  const handlePurchase = useCallback(() => {
    if (!selectedRoom) return;
    const success = purchaseRoom(selectedRoom.id);
    if (success) {
      updateRoom(selectedRoom.id);
      showToast(`Key for Room ${selectedRoom.number} registered.`, 'success');
      playSFX('wax-stamp');
    }
  }, [selectedRoom, purchaseRoom, updateRoom, showToast, playSFX]);

  const handleMidnightUnlock = useCallback(() => {
    localStorage.setItem('room000_unlocked', 'true');
    setRoom000Unlocked(true);
    showToast('THE CLOCK CHIMES MIDNIGHT. Secret Room 000 is now visible on the key rack!', 'success');
  }, [showToast]);

  const ownedRooms = useMemo(() => {
    const ownedIds = guest?.ownedRoomIds || (guest?.roomId ? [guest.roomId] : []);
    return ROOMS.filter(r => ownedIds.includes(r.id));
  }, [guest]);

  return (
    <div className="min-h-screen w-full relative">
      <VelvetTexture variant="lobby" />
      <PalmLeaves />
      <AmbientParticles />
      <Navigation />

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center relative px-4 pt-14">
        {/* Wordmark */}
        <h1
          className="font-display text-4xl md:text-6xl lg:text-7xl text-parchment tracking-[0.12em] text-center relative z-10"
          style={{
            textShadow: '0 0 30px rgba(212, 132, 154, 0.15), 0 0 60px rgba(212, 132, 154, 0.05)',
            opacity: animStage >= 3 ? 1 : 0,
            transform: animStage >= 3 ? 'translateY(0)' : 'translateY(15px)',
            transition: 'all 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          Hotel Eclipse
        </h1>

        {/* Divider */}
        <div
          className="w-32 h-px bg-brass/40 mt-4 mb-4"
          style={{
            opacity: animStage >= 3 ? 1 : 0,
            transition: 'opacity 0.8s ease',
          }}
        />

        {/* Tagline */}
        <p
          className="font-body text-base text-smoke/70 italic tracking-wider"
          style={{
            opacity: animStage >= 4 ? 1 : 0,
            transition: 'opacity 0.5s ease',
          }}
        >
          Where the night begins.
        </p>

        {/* Welcome banner */}
        {guest && (
          <div
            className="mt-8 max-w-[500px] w-full bg-velvet border border-brass/20 px-6 py-3 flex items-center gap-4"
            style={{
              opacity: animStage >= 4 ? 1 : 0,
              transform: animStage >= 4 ? 'translateY(0)' : 'translateY(-20px)',
              transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {guest.photoDataUrl && (
              <img src={guest.photoDataUrl} alt="" className="w-10 h-12 object-cover border-[3px] border-parchment -rotate-2" />
            )}
            <div>
              <p className="font-body font-semibold text-sm text-smoke">Welcome back, {guest.name}</p>
              <p className="font-data text-[10px] text-mauve">The Eclipse is open.</p>
            </div>
            {guest.roomId && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-dusty-rose animate-pulse" />
            )}
          </div>
        )}
      </section>

      {/* Live Ticker */}
      <div
        style={{
          opacity: animStage >= 2 ? 1 : 0,
          transform: animStage >= 2 ? 'translateY(0)' : 'translateY(100%)',
          transition: 'all 0.6s ease',
        }}
      >
        <LiveTickerBar />
      </div>

      {/* Key Rack Section */}
      <section className="relative z-10 max-w-[1200px] mx-auto px-4 py-16 md:py-20">
        {/* Concierge desk */}
        <div
          className="relative"
          style={{
            opacity: animStage >= 5 ? 1 : 0,
            transform: animStage >= 5 ? 'translateY(0)' : 'translateY(40px)',
            transition: 'all 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Desk surface */}
          <div className="wood-grain-dark h-[60px] relative" style={{ borderTop: '3px solid rgba(201,168,76,0.12)', boxShadow: '0 20px 60px rgba(0,0,0,0.8)' }}>
            <div className="absolute -top-3 left-0 right-0 h-3" style={{ background: 'linear-gradient(180deg, #3D1F1F 0%, #2A1515 100%)' }} />
            {/* Concierge bell */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <BrassBell scale={0.4} />
            </div>



            {/* Vintage Mailbox */}
            <div
              className="absolute right-12 top-1/2 -translate-y-1/2 group cursor-pointer flex items-center gap-2 z-20"
              onClick={() => { setMailboxOpen(true); playSFX('click'); }}
            >
              <div className="relative w-12 h-8 bg-[#2A1810] border-2 border-brass/50 rounded-t-lg shadow-md flex items-center justify-center hover:border-brass transition-colors">
                {/* Brass Mail slot */}
                <div className="w-8 h-1 bg-brass rounded-sm" />
                {/* Envelope indicator when there are unread messages */}
                {hasUnreadLetters && (
                  <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-dusty-rose rounded-full animate-pulse border border-velvet" />
                )}
              </div>
              <span className="font-data text-[9px] text-brass uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">Post Office</span>
            </div>
          </div>

          {/* Key Rack Board */}
          <div
            className="wood-grain-dark border-2 border-brass/10 p-6 md:p-10 flex flex-col md:flex-row gap-8 items-center md:items-start"
            style={{
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5), inset 0 -1px 2px rgba(201,168,76,0.05)',
              opacity: animStage >= 6 ? 1 : 0,
              transition: 'opacity 0.6s ease',
            }}
          >
            {/* Left/Middle: Keys grid */}
            <div className="flex-1 w-full">
              {/* Brass rod */}
              <div className="brass-metallic h-1 w-full shadow-md relative mb-8">
                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-3 h-3 brass-metallic" />
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-3 h-3 brass-metallic" />
              </div>

              {/* Keys grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-4">
                {visibleRooms.map((room, i) => (
                  <div
                    key={room.id}
                    style={{
                      opacity: animStage >= 7 ? 1 : 0,
                      transform: animStage >= 7 ? 'translateY(0)' : 'translateY(-30px)',
                      transition: `all 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${i * 0.12}s`,
                    }}
                  >
                    <KeyStation room={room} angle={keyAngles[room.id] || 0} onInspect={() => handleInspect(room)} />
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Grandfather Clock */}
            <div className="flex-shrink-0 flex items-center justify-center md:self-start md:pt-4">
            </div>
          </div>
        </div>

        {/* My Rooms Section */}
        {ownedRooms.length > 0 && (
          <div
            className="mt-12 pt-8 border-t border-dusty-rose/15"
            style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(212, 132, 154, 0.03) 100%)' }}
          >
            <p className="font-data text-[10px] text-dusty-rose tracking-[0.15em] uppercase mb-6">Your Sanctuary</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {ownedRooms.map(room => (
                <div key={room.id} className="flex items-center gap-4 bg-noir/40 border border-brass/10 p-4 rounded-sm hover:border-brass/35 transition-all">
                  <BrassKey roomNumber={room.number} tagColor={room.tagColor} scale={0.75} />
                  <div>
                    <p className="font-display text-base text-parchment leading-snug">{room.name}</p>
                    <p className="font-data text-xs text-brass mt-0.5">Room {room.number}</p>
                    <button
                      onClick={() => navigate(`/room/${room.id}`)}
                      className="font-body font-semibold text-[11px] text-brass hover:underline mt-2 flex items-center gap-1 uppercase tracking-wider"
                    >
                      Enter room →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-4 md:px-8 py-8 border-t border-mauve/20 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <p className="font-display text-sm text-smoke tracking-wider">Hotel Eclipse</p>
          <p className="font-data text-[10px] text-mauve">Est. 1974</p>
        </div>
        <p className="font-body text-xs text-mauve italic">A digital sanctuary for the nocturnal soul.</p>
        <p className="font-data text-[10px] text-mauve">All rooms are digital experiences. No refunds after midnight.</p>
      </footer>

      {/* Inspector Modal */}
      {showInspector && (
        <KeyInspector
          room={selectedRoom}
          onClose={() => setShowInspector(false)}
          onPurchase={handlePurchase}
        />
      )}



      {/* Vintage LetterBox Drawer */}
      {mailboxOpen && (
        <LetterBox onClose={() => setMailboxOpen(false)} />
      )}
    </div>
  );
};

export default Lobby;
