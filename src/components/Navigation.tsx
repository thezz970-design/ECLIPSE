import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useGuest } from '@/contexts/GuestContext';

const Navigation: React.FC = () => {
  const { guest, signOut } = useGuest();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hidden on reception
  if (location.pathname === '/reception' || location.pathname === '/') return null;

  const isLobby = location.pathname === '/lobby';

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4 md:px-8 transition-all duration-300 ${
          scrolled ? 'bg-noir/90 backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        {/* Wordmark */}
        <button
          onClick={() => navigate('/lobby')}
          className="font-display text-lg uppercase tracking-[0.15em] text-parchment hover:text-shadow-neon-pink transition-all duration-300"
        >
          Hotel Eclipse
        </button>

        {/* Center dots - lobby only */}
        {isLobby && (
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => navigate('/lobby')}
              className="flex items-center gap-2"
            >
              <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                isLobby ? 'bg-dusty-rose scale-125' : 'bg-mauve'
              }`} />
              <span className="font-data text-[10px] uppercase text-smoke/60">Lobby</span>
            </button>
          </div>
        )}

        {/* Guest status */}
        <div className="flex items-center gap-3">
          {guest ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 bg-velvet border border-brass/30 hover:border-brass/60 transition-colors"
              >
                {guest.photoDataUrl && (
                  <img
                    src={guest.photoDataUrl}
                    alt=""
                    className="w-8 h-10 object-cover border-2 border-parchment -rotate-2"
                  />
                )}
                <span className="font-data text-xs text-smoke">{guest.name.split(' ')[0]}</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-1 w-44 bg-velvet border border-mauve/30 shadow-deep z-50">
                  <button
                    onClick={() => { navigate('/reception'); setMenuOpen(false); }}
                    className="block w-full text-left px-4 py-2 font-data text-xs text-smoke hover:text-brass hover:bg-noir/50 transition-colors"
                  >
                    My Passport
                  </button>
                  <button
                    onClick={() => { signOut(); setMenuOpen(false); }}
                    className="block w-full text-left px-4 py-2 font-data text-xs text-mauve hover:text-dusty-rose hover:bg-noir/50 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => navigate('/reception')}
              className="brass-metallic px-4 py-1.5 font-body font-semibold text-xs uppercase text-noir tracking-wider hover:shadow-brass transition-shadow"
            >
              Check In
            </button>
          )}

          {/* Mobile menu toggle */}
          <button
            className="md:hidden text-smoke/60 hover:text-smoke"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 6h14M3 10h14M3 14h10" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-noir flex flex-col items-center justify-center gap-8 md:hidden">
          <button
            onClick={() => { navigate('/lobby'); setMenuOpen(false); }}
            className="font-display text-2xl text-parchment tracking-wider"
          >
            Lobby
          </button>
          <button
            onClick={() => { navigate('/reception'); setMenuOpen(false); }}
            className="font-display text-2xl text-parchment tracking-wider"
          >
            Passport
          </button>
          {guest && (
            <button
              onClick={() => { signOut(); setMenuOpen(false); }}
              className="font-data text-sm text-dusty-rose mt-8"
            >
              Sign Out
            </button>
          )}
          <button
            onClick={() => setMenuOpen(false)}
            className="absolute top-4 right-4 text-smoke/60"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
};

export default Navigation;
