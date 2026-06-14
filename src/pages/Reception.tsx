import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useGuest } from '@/contexts/GuestContext';
import { useToast } from '@/contexts/ToastContext';
import VelvetTexture from '@/components/VelvetTexture';
import BrassBell from '@/components/BrassBell';
import BrassKey from '@/components/BrassKey';
import { processPolaroid } from '@/lib/polaroid';
import { TRAITS } from '@/types';

// Spotlight effect component
const Spotlight: React.FC = React.memo(() => (
  <div
    className="fixed inset-0 pointer-events-none z-[1]"
    style={{
      background: 'radial-gradient(ellipse 600px 800px at 50% 45%, rgba(232, 145, 58, 0.12) 0%, rgba(201, 168, 76, 0.05) 30%, transparent 60%)',
      animation: 'spotlightDrift 8s ease-in-out infinite',
    }}
  />
));

// Typewriter text effect
const TypewriterText: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const [displayed, setDisplayed] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const startTimeout = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        if (i < text.length) {
          setDisplayed(text.slice(0, i + 1));
          i++;
        } else {
          clearInterval(interval);
          setTimeout(() => setDone(true), 3000);
        }
      }, 50);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(startTimeout);
  }, [text, delay]);

  useEffect(() => {
    if (done) {
      const fade = setTimeout(() => setShowCursor(false), 1000);
      return () => clearTimeout(fade);
    }
  }, [done]);

  return (
    <span className="font-data text-sm text-smoke">
      {displayed}
      {showCursor && !done && <span className="animate-cursor-blink">|</span>}
    </span>
  );
};

// Guest Ledger Form (First Visit)
const GuestLedger: React.FC<{ onSubmit: (name: string, trait: string, photo: string) => void }> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [trait, setTrait] = useState<string>(TRAITS[0]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [stamping, setStamping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef(false);

  const isValid = name.trim().length >= 2 && photo;

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setProcessing(true);
    try {
      const dataUrl = await processPolaroid(file);
      setPhoto(dataUrl);
    } catch {
      // silently fail
    }
    setProcessing(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragRef.current = false;
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleSubmit = useCallback(() => {
    if (!isValid) return;
    setStamping(true);
    setTimeout(() => {
      onSubmit(name.trim(), trait, photo!);
    }, 800);
  }, [isValid, name, trait, photo, onSubmit]);

  return (
    <div
      className="relative z-20 w-[340px] md:w-[380px] h-auto"
      style={{ transform: 'rotate(-2deg)' }}
    >
      {/* Ledger cover */}
      <div
        className="relative bg-mahogany border-[12px] border-[#2A1810] shadow-deep"
        style={{
          borderRadius: '2px',
          boxShadow: 'inset 0 0 20px rgba(0,0,0,0.3), 0 8px 20px rgba(0,0,0,0.4), 0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Spine */}
        <div className="absolute left-0 top-0 bottom-0 w-5 bg-[#2A1810] border-r border-[#1A1008]/50">
          {[0, 1, 2].map(i => (
            <div key={i} className="absolute left-0 right-0 h-[3px] bg-[#1A1008]" style={{ top: `${25 + i * 30}%`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)' }} />
          ))}
        </div>

        {/* Cover text */}
        <div className="px-8 pt-6 pb-4 pl-10">
          <h2 className="font-display text-lg text-brass tracking-[0.15em]">GUEST LEDGER</h2>
          <div className="w-20 h-px bg-brass/40 mt-2 mb-1" />
          <p className="font-data text-[10px] text-smoke/60">Hotel Eclipse</p>
          <p className="font-data text-[9px] text-mauve">Est. 1974</p>
        </div>

        {/* Open pages */}
        <div
          className="mx-4 mb-4 p-5 relative"
          style={{
            background: '#F5F0E6',
            backgroundImage: 'repeating-linear-gradient(180deg, transparent, transparent 31px, rgba(107,78,90,0.12) 31px, rgba(107,78,90,0.12) 32px)',
            boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.08)',
          }}
        >
          {/* Margin line */}
          <div className="absolute left-10 top-5 bottom-5 w-px bg-dusty-rose/20" />

          {/* Stamp animation */}
          {stamping && (
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
              <div
                className="w-16 h-16 rounded-full border-2 border-dusty-rose flex items-center justify-center animate-in zoom-in duration-300"
                style={{ animation: 'stampDrop 0.4s ease-out' }}
              >
                <span className="font-data text-[7px] text-dusty-rose text-center uppercase leading-tight">
                  Hotel<br/>Eclipse<br/>◆<br/>Est.1974
                </span>
              </div>
              {[0, 1, 2, 3, 4].map(i => (
                <div
                  key={i}
                  className="absolute w-1 h-1 rounded-full bg-dusty-rose/40"
                  style={{
                    animation: `inkSplatter 0.5s ease-out ${i * 0.05}s forwards`,
                    transform: `rotate(${i * 72}deg)`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Form fields */}
          <div className="space-y-4 relative z-[5]" style={{ opacity: stamping ? 0.3 : 1, transition: 'opacity 0.3s' }}>
            {/* Name */}
            <div>
              <label className="block font-data text-[11px] uppercase text-mauve tracking-wider mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Sign here..."
                className="w-full bg-transparent border-b border-dashed border-mauve/40 font-script text-lg text-mahogany placeholder-mauve/30 focus:border-dusty-rose focus:outline-none transition-colors pb-1"
              />
              {name.length > 0 && name.length < 2 && (
                <p className="font-data text-[10px] text-dusty-rose mt-1">A name, please. Even a pseudonym.</p>
              )}
            </div>

            {/* Trait */}
            <div>
              <label className="block font-data text-[11px] uppercase text-mauve tracking-wider mb-1">Your Nature</label>
              <select
                value={trait}
                onChange={e => setTrait(e.target.value)}
                className="w-full bg-transparent border-b border-dashed border-mauve/40 font-script text-lg text-mahogany focus:border-dusty-rose focus:outline-none transition-colors pb-1 appearance-none cursor-pointer"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23C9A84C' fill='none' stroke-width='1.5'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right center' }}
              >
                {TRAITS.map(t => <option key={t} value={t} className="bg-parchment text-noir font-data text-sm">{t}</option>)}
              </select>
            </div>

            {/* Photo */}
            <div>
              <label className="block font-data text-[11px] uppercase text-mauve tracking-wider mb-1">Your Portrait</label>
              <div
                className={`w-[120px] h-[150px] border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  photo ? 'border-dusty-rose/50' : 'border-mauve/30 hover:border-dusty-rose'
                }`}
                onDragOver={e => { e.preventDefault(); }}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                {processing ? (
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-1.5 h-3 bg-brass animate-loader-square" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                ) : photo ? (
                  <img src={photo} alt="Portrait" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <svg width="24" height="20" viewBox="0 0 24 20" fill="none" className="text-mauve mb-1">
                      <rect x="2" y="4" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="12" cy="11" r="3" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="18" cy="6" r="1.5" fill="currentColor" />
                    </svg>
                    <span className="font-data text-[9px] text-mauve text-center">Drop photo or click</span>
                  </>
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!isValid}
              className={`w-full h-11 brass-metallic font-body font-semibold text-[11px] uppercase text-noir tracking-wider transition-all ${
                isValid ? 'shadow-brass hover:shadow-lg active:shadow-inset-btn' : 'opacity-40 cursor-not-allowed'
              }`}
            >
              Seal Your Entry
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes stampDrop {
          0% { transform: translateY(-40px) scale(0.8); opacity: 0; }
          50% { transform: translateY(5px) scale(1.05); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes inkSplatter {
          0% { transform: rotate(var(--rotate, 0deg)) translateX(0); opacity: 0.6; }
          100% { transform: rotate(var(--rotate, 0deg)) translateX(30px); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

// Guest Passport (Return Visit)
const GuestPassport: React.FC<{ guest: NonNullable<ReturnType<typeof useGuest>['guest']>; onEdit: () => void }> = ({ guest, onEdit }) => {
  const navigate = useNavigate();
  const { signOut } = useGuest();
  const checkInDate = new Date(guest.checkInDate);
  const dateStr = checkInDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  const traitColors: Record<string, string> = {
    'The Night Owl': '#D4849A',
    'The High Roller': '#E8913A',
    'The Jazz Cat': '#9B6BFF',
    'The Wanderer': '#7DD3C0',
    'The Dreamer': '#C9A84C',
  };

  return (
    <div className="relative z-20 animate-in slide-in-from-left-20 fade-in duration-1000">
      {/* Passport */}
      <div
        className="w-[400px] md:w-[440px] bg-parchment shadow-deep p-6 relative"
        style={{
          transform: 'rotate(1deg)',
          border: '1px solid rgba(107, 78, 90, 0.2)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(201, 168, 76, 0.08)',
        }}
      >
        <div className="flex gap-5">
          {/* Left - Photo & ID */}
          <div className="w-[40%]">
            {guest.photoDataUrl && (
              <img
                src={guest.photoDataUrl}
                alt="Guest"
                className="w-[120px] h-[150px] object-cover border-[6px] border-parchment shadow-deep -rotate-2"
              />
            )}
            <p className="font-data text-[10px] text-mauve mt-2">{guest.passportId}</p>
          </div>

          {/* Right - Details */}
          <div className="w-[60%]">
            <h3 className="font-display text-base text-noir tracking-wider">Hotel Eclipse</h3>
            <p className="font-data text-[9px] uppercase text-mauve tracking-wider">Official Guest Passport</p>
            <div className="w-24 h-px bg-brass/30 my-2" />
            <p className="font-display text-xl text-noir">{guest.name}</p>
            <p className="font-body text-xs text-dusty-rose italic">{guest.trait}</p>
            <p className="font-data text-[10px] text-mauve mt-1">Checked in: {dateStr}</p>

            {/* Stamps */}
            <div className="flex gap-1 mt-3 flex-wrap">
              {['MIAMI 1974', guest.trait.toUpperCase(), 'ECLIPSE VIP'].map((text, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full border border-dashed flex items-center justify-center"
                  style={{
                    borderColor: [traitColors[guest.trait] || '#D4849A', '#9B6BFF', '#C9A84C'][i],
                    transform: `rotate(${(i - 1) * 12}deg)`,
                  }}
                >
                  <span className="font-data text-[5px] uppercase text-mauve text-center leading-none">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Key attachment */}
        <div className="absolute -bottom-4 right-4">
          <div className="group cursor-pointer" onClick={() => navigate('/lobby')}>
            <BrassKey
              roomNumber="LOBBY"
              tagColor="#D4849A"
              scale={0.6}
              rotate={15}
              interactive
            />
            <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 font-data text-[10px] text-brass opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Enter the Lobby →
            </span>
          </div>
        </div>
      </div>

      {/* Welcome message */}
      <div className="text-center mt-8 mb-4">
        <TypewriterText
          text={`Welcome back, ${guest.name}. ${guest.roomId ? 'Your room is waiting.' : 'Your room awaits your choosing.'}`}
          delay={500}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-6">
        {guest.roomId && (
          <button
            onClick={() => navigate(`/room/${guest.roomId}`)}
            className="font-data text-[11px] uppercase tracking-wider text-dusty-rose hover:underline"
          >
            View My Room
          </button>
        )}
        <button
          onClick={onEdit}
          className="font-data text-[11px] uppercase tracking-wider text-smoke hover:text-brass transition-colors"
        >
          Edit Profile
        </button>
        <button
          onClick={signOut}
          className="font-data text-[11px] uppercase tracking-wider text-mauve hover:text-dusty-rose transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
};

// Main Reception Page
const Reception: React.FC = () => {
  const { guest, isCheckedIn, checkIn, signOut } = useGuest();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(!isCheckedIn);
  const [animStage, setAnimStage] = useState(0);

  useEffect(() => {
    const stages = [0, 1, 2, 3, 4, 5, 6, 7];
    stages.forEach((_, i) => {
      setTimeout(() => setAnimStage(i + 1), i * 300);
    });
  }, []);

  const handleCheckIn = useCallback((name: string, trait: string, photo: string) => {
    checkIn(name, trait, photo);
    showToast('Your passport has been sealed. Proceed to the Lobby.');
    setTimeout(() => {
      setShowForm(false);
      setTimeout(() => navigate('/lobby'), 1500);
    }, 1000);
  }, [checkIn, showToast, navigate]);

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col items-center justify-center pb-20">
      <VelvetTexture variant="default" />
      <Spotlight />

      {/* Geometric wallpaper pattern */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-40"
        style={{
          backgroundImage: `
            repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(201,168,76,0.04) 40px, rgba(201,168,76,0.04) 41px),
            repeating-linear-gradient(-45deg, transparent, transparent 40px, rgba(201,168,76,0.04) 40px, rgba(201,168,76,0.04) 41px)
          `,
        }}
      />

      {/* Reception Desk Surface */}
      <div
        className="relative z-10 w-[90vw] max-w-[800px]"
        style={{
          perspective: '1200px',
          opacity: animStage >= 2 ? 1 : 0,
          transform: animStage >= 2 ? 'translateY(0)' : 'translateY(60px)',
          transition: 'all 1s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          className="wood-grain relative"
          style={{
            height: '200px',
            transform: 'rotateX(8deg)',
            transformOrigin: 'bottom center',
            borderTop: '4px solid rgba(201, 168, 76, 0.15)',
            boxShadow: '0 40px 80px rgba(0,0,0,0.7), inset 0 2px 4px rgba(0,0,0,0.5)',
          }}
        >
          {/* Hotel plaque */}
          <div
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            style={{
              opacity: animStage >= 3 ? 1 : 0,
              transform: animStage >= 3 ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(20px)',
              transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div
              className="brass-metallic px-6 py-2 relative"
              style={{
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.4), 0 1px 2px rgba(201,168,76,0.2)',
              }}
            >
              <span
                className="font-display text-sm text-noir tracking-[0.2em]"
                style={{ textShadow: '0 1px 0 rgba(255,255,255,0.2), 0 -1px 0 rgba(0,0,0,0.3)' }}
              >
                Hotel Eclipse
              </span>
              {/* Screw heads */}
              {[[4, 4], [192, 4], [4, 30], [192, 30]].map(([x, y], i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 rounded-full"
                  style={{
                    left: x, top: y,
                    background: 'radial-gradient(circle, #8B7355 0%, #5C4A3A 100%)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Desk items on top */}
        <div
          className="absolute top-0 left-0 right-0 flex justify-center items-start gap-16 md:gap-24"
          style={{ transform: 'rotateX(8deg) translateY(-60%)', transformOrigin: 'bottom center' }}
        >
          {/* Ledger or Passport */}
          <div
            style={{
              opacity: animStage >= 4 ? 1 : 0,
              transform: animStage >= 4 ? 'translateY(0) rotate(-2deg)' : 'translateY(-40px) rotate(-4deg)',
              transition: 'all 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {showForm && !guest ? (
              <GuestLedger onSubmit={handleCheckIn} />
            ) : guest ? (
              <GuestPassport guest={guest} onEdit={() => showToast('Profile editing coming soon.')} />
            ) : null}
          </div>

          {/* Brass Bell */}
          <div
            className="mt-12 hidden md:block"
            style={{
              opacity: animStage >= 5 ? 1 : 0,
              transform: animStage >= 5 ? 'scale(1)' : 'scale(0.9)',
              transition: 'all 0.6s ease-out',
            }}
          >
            <BrassBell scale={0.9} />
          </div>
        </div>
      </div>

      {/* Sign out if returning */}
      {guest && (
        <button
          onClick={signOut}
          className="fixed bottom-6 left-6 z-20 font-data text-[11px] uppercase text-mauve hover:text-dusty-rose transition-colors"
        >
          Sign Out
        </button>
      )}
    </div>
  );
};

export default Reception;
