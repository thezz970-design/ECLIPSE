import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGuest } from '@/contexts/GuestContext';
import { useAudio } from '@/contexts/AudioContext';
import { useToast } from '@/contexts/ToastContext';

interface Letter {
  id: string;
  date: string;
  from: string;
  to: string;
  content: string;
  isRead: boolean;
  sealed: boolean;
}

const LORE_LETTERS: Letter[] = [
  {
    id: 'lore-1',
    date: '14 October 1974',
    from: 'A Midnight Guest (Room 001)',
    to: 'The Next Resident',
    content: 'To whoever chooses Room 104. Listen closely to the record player. There is a secret code embedded at exactly 33 RPM. The concierge is watching, but he does not know about the numbers.',
    isRead: false,
    sealed: true,
  },
  {
    id: 'lore-2',
    date: '3 November 1974',
    from: 'The Dreamer (Room 303)',
    to: 'A Fellow Dreamer',
    content: 'The crystal ball is not a simple mirror of the future. It responds to the nature of your soul. Try seeking a fortune multiple times—some spirits only speak after they trust your presence. Look for the white embers.',
    isRead: false,
    sealed: true,
  },
  {
    id: 'lore-3',
    date: '12 June 1976',
    from: 'The Novelist (Room 101)',
    to: 'A Curious Soul',
    content: 'My book remains incomplete, scattered across the pages of this hotel. If you find my typewriter in Room 101, type the word "ECLIPSE" to unlock the missing chapter and see what remains.',
    isRead: false,
    sealed: true,
  }
];

interface LetterBoxProps {
  onClose: () => void;
}

export default function LetterBox({ onClose }: LetterBoxProps) {
  const { guest } = useGuest();
  const { playSFX } = useAudio();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'write' | 'inbox' | 'sent'>('write');
  const [letters, setLetters] = useState<Letter[]>([]);
  const [activeLetter, setActiveLetter] = useState<Letter | null>(null);

  // Form states
  const [toRoom, setToRoom] = useState('104');
  const [content, setContent] = useState('');
  const [sealing, setSealing] = useState(false);
  const [sealed, setSealed] = useState(false);

  // Load letters
  useEffect(() => {
    const stored = localStorage.getItem('eclipse_letters');
    if (stored) {
      setLetters(JSON.parse(stored));
    } else {
      localStorage.setItem('eclipse_letters', JSON.stringify(LORE_LETTERS));
      setLetters(LORE_LETTERS);
    }
  }, []);

  const handleType = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    playSFX('typewriter');
    // Ring bell occasionally on line breaks or spaces
    if (e.target.value.length % 40 === 0 && e.target.value.length > 0) {
      playSFX('typewriter-bell');
    }
  };

  const handleSend = () => {
    if (!content.trim()) return;
    setSealing(true);
    playSFX('wax-stamp');

    setTimeout(() => {
      setSealed(true);
      setTimeout(() => {
        const newLetter: Letter = {
          id: `let-${Math.floor(Math.random() * 99999)}`,
          date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
          from: guest?.name || 'Anonymous Guest',
          to: `Room ${toRoom}`,
          content: content.trim(),
          isRead: true,
          sealed: true,
        };

        const updated = [newLetter, ...letters];
        localStorage.setItem('eclipse_letters', JSON.stringify(updated));
        setLetters(updated);
        showToast('Your letter has been sealed and sent.', 'success');

        // Reset form
        setContent('');
        setSealing(false);
        setSealed(false);
        setTab('sent');
      }, 1200);
    }, 1000);
  };

  const handleSelectLetter = (lettr: Letter) => {
    setActiveLetter(lettr);
    playSFX('key');

    // Mark as read
    if (!lettr.isRead) {
      const updated = letters.map(l => l.id === lettr.id ? { ...l, isRead: true } : l);
      localStorage.setItem('eclipse_letters', JSON.stringify(updated));
      setLetters(updated);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/90 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />

      {/* Writing Desk Cabinet */}
      <div className="relative max-w-[760px] w-[95vw] h-[85vh] bg-[#2A1810] border-[12px] border-[#1A1008] shadow-deep flex flex-col z-10"
        style={{
          boxShadow: 'inset 0 0 40px rgba(0,0,0,0.6), 0 25px 50px -12px rgba(0,0,0,0.8)',
          borderRadius: '4px'
        }}>
        
        {/* Brass Plaque */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 brass-metallic px-6 py-1 z-30 shadow-md">
          <span className="font-display text-[10px] text-noir tracking-[0.2em] font-semibold">POST OFFICE & MAILBOX</span>
        </div>

        {/* Desk Header Tabs */}
        <div className="flex justify-between border-b border-[#1A1008] bg-[#1F100A] px-6 pt-5 pb-2">
          <div className="flex gap-4">
            <button
              onClick={() => { setTab('write'); setActiveLetter(null); playSFX('click'); }}
              className={`font-data text-[10px] uppercase tracking-wider px-3 py-1.5 transition-all ${
                tab === 'write' ? 'bg-[#3D251A] text-brass border-b-2 border-brass' : 'text-mauve hover:text-smoke'
              }`}
            >
              Write Letter
            </button>
            <button
              onClick={() => { setTab('inbox'); setActiveLetter(null); playSFX('click'); }}
              className={`font-data text-[10px] uppercase tracking-wider px-3 py-1.5 transition-all relative ${
                tab === 'inbox' ? 'bg-[#3D251A] text-brass border-b-2 border-brass' : 'text-mauve hover:text-smoke'
              }`}
            >
              Inbox
              {letters.filter(l => !l.isRead && l.from !== guest?.name).length > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-dusty-rose animate-pulse" />
              )}
            </button>
            <button
              onClick={() => { setTab('sent'); setActiveLetter(null); playSFX('click'); }}
              className={`font-data text-[10px] uppercase tracking-wider px-3 py-1.5 transition-all ${
                tab === 'sent' ? 'bg-[#3D251A] text-brass border-b-2 border-brass' : 'text-mauve hover:text-smoke'
              }`}
            >
              Sent
            </button>
          </div>
          <button onClick={onClose} className="font-data text-[10px] text-mauve hover:text-dusty-rose uppercase tracking-wider">
            Close Desk
          </button>
        </div>

        {/* Desk Content */}
        <div className="flex-1 p-6 overflow-hidden flex gap-6 relative">
          
          {/* Main workspace */}
          <div className="flex-1 h-full flex flex-col relative overflow-hidden">
            {tab === 'write' ? (
              // Write Letter Sheet
              <div className="flex-1 bg-parchment p-8 relative flex flex-col shadow-inner overflow-y-auto"
                style={{
                  backgroundImage: 'repeating-linear-gradient(180deg, transparent, transparent 31px, rgba(107,78,90,0.08) 31px, rgba(107,78,90,0.08) 32px)',
                  boxShadow: 'inset 0 0 15px rgba(0,0,0,0.05), 0 4px 15px rgba(0,0,0,0.1)'
                }}>
                
                {/* Red Margin Line */}
                <div className="absolute left-10 top-0 bottom-0 w-px bg-dusty-rose/25" />

                {/* Form fields */}
                <div className="pl-6 space-y-4 flex-1 flex flex-col relative z-10">
                  <div className="flex justify-between items-center border-b border-mauve/10 pb-2">
                    <div>
                      <span className="font-data text-[9px] uppercase text-mauve">Date:</span>
                      <span className="font-data text-xs text-mahogany ml-2 font-semibold">
                        {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    <div>
                      <label className="font-data text-[9px] uppercase text-mauve mr-2">To Room:</label>
                      <select
                        value={toRoom}
                        onChange={e => { setToRoom(e.target.value); playSFX('click'); }}
                        className="bg-transparent border-b border-dashed border-mauve/40 font-data text-xs text-mahogany focus:outline-none"
                      >
                        <option value="104">104 - Midnight Jazz Suite</option>
                        <option value="077">077 - Ocean Twilight Casino</option>
                        <option value="303">303 - Velvet Smoke Lounge</option>
                        <option value="212">212 - Palm Garden Suite</option>
                        <option value="001">001 - The Penthouse</option>
                        <option value="418">418 - Neon Dream Arcade</option>
                        <option value="101">101 - Writer's Sanctuary</option>
                        <option value="Lobby">Lobby Concierge</option>
                      </select>
                    </div>
                  </div>

                  <div className="border-b border-mauve/10 pb-2">
                    <span className="font-data text-[9px] uppercase text-mauve">From:</span>
                    <span className="font-script text-lg text-mahogany ml-2 font-bold select-none">
                      {guest?.name || 'Anonymous Guest'}
                    </span>
                  </div>

                  {/* Letter Body */}
                  <textarea
                    value={content}
                    onChange={handleType}
                    disabled={sealing}
                    placeholder="Dearest..."
                    className="flex-1 bg-transparent resize-none font-script text-xl text-mahogany placeholder-mauve/30 focus:outline-none leading-[32px] pt-1"
                    style={{ backgroundAttachment: 'local' }}
                  />

                  {/* Letter Actions */}
                  <div className="flex justify-end pt-4 border-t border-mauve/10 bg-parchment">
                    <button
                      onClick={handleSend}
                      disabled={!content.trim() || sealing}
                      className="px-6 py-2 bg-mahogany text-parchment font-data text-[10px] uppercase tracking-wider hover:bg-[#2A1515] transition-colors relative"
                    >
                      {sealing ? 'Sealing...' : 'Seal & Send'}
                    </button>
                  </div>
                </div>

                {/* Wax Seal Animation Layer */}
                {sealing && (
                  <div className="absolute inset-0 flex items-center justify-center z-50 bg-noir/20 backdrop-blur-[1px]">
                    <div className="relative flex flex-col items-center">
                      {/* Descending Metal Stamp */}
                      <div className="w-10 h-24 bg-brass border border-brass/50 rounded-t-lg shadow-deep origin-top animate-stampDown relative"
                        style={{
                          background: 'linear-gradient(135deg, #C9A84C 0%, #E8D090 25%, #C9A84C 50%, #A08030 75%, #C9A84C 100%)',
                        }}>
                        <div className="absolute bottom-0 left-0 right-0 h-4 bg-brass border-t border-noir/20" />
                      </div>

                      {/* Expanding Melting Red Wax */}
                      <div className="w-14 h-14 rounded-full bg-red-700 opacity-90 shadow-lg border border-red-800 animate-waxExpand flex items-center justify-center mt-2"
                        style={{
                          backgroundImage: 'radial-gradient(circle at 35% 35%, #EF4444 0%, #B91C1C 70%, #7F1D1D 100%)'
                        }}>
                        {sealed && (
                          <span className="font-display text-base text-red-950 font-bold select-none animate-in fade-in duration-300">
                            E
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : activeLetter ? (
              // Read Letter
              <div className="flex-1 bg-parchment p-8 relative flex flex-col shadow-inner overflow-y-auto"
                style={{
                  backgroundImage: 'repeating-linear-gradient(180deg, transparent, transparent 31px, rgba(107,78,90,0.08) 31px, rgba(107,78,90,0.08) 32px)',
                  boxShadow: 'inset 0 0 15px rgba(0,0,0,0.05)'
                }}>
                <div className="absolute left-10 top-0 bottom-0 w-px bg-dusty-rose/25" />

                <div className="pl-6 space-y-4 flex-1 flex flex-col relative z-10">
                  <div className="flex justify-between items-center border-b border-mauve/10 pb-2">
                    <div>
                      <span className="font-data text-[9px] uppercase text-mauve">Date:</span>
                      <span className="font-data text-xs text-mahogany ml-2 font-semibold">{activeLetter.date}</span>
                    </div>
                    <div>
                      <span className="font-data text-[9px] uppercase text-mauve">To:</span>
                      <span className="font-data text-xs text-mahogany ml-2 font-semibold">{activeLetter.to}</span>
                    </div>
                  </div>

                  <div className="border-b border-mauve/10 pb-2">
                    <span className="font-data text-[9px] uppercase text-mauve">From:</span>
                    <span className="font-script text-lg text-mahogany ml-2 font-bold">{activeLetter.from}</span>
                  </div>

                  <p className="flex-1 font-script text-xl text-mahogany leading-[32px] pt-1 whitespace-pre-wrap">
                    {activeLetter.content}
                  </p>

                  {/* Red Wax Seal on Paper */}
                  <div className="flex justify-end p-4">
                    <div className="w-12 h-12 rounded-full border border-red-950 flex items-center justify-center shadow-md relative"
                      style={{
                        background: 'radial-gradient(circle at 35% 35%, #EF4444 0%, #991B1B 70%, #680505 100%)'
                      }}>
                      <span className="font-display text-xs text-red-950 font-bold select-none opacity-80">E</span>
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 font-data text-[6px] text-red-300 uppercase tracking-widest">SEALED</div>
                    </div>
                  </div>

                  <button
                    onClick={() => { setActiveLetter(null); playSFX('click'); }}
                    className="font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider self-start"
                  >
                    ← Back to List
                  </button>
                </div>
              </div>
            ) : (
              // Mailbox List
              <div className="flex-1 bg-[#1F100A] border border-[#1A1008] p-4 overflow-y-auto space-y-3 shadow-inner">
                {letters.filter(l => tab === 'inbox' ? l.from !== guest?.name : l.from === guest?.name).length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-20">
                    <svg className="w-12 h-12 text-mauve/40 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <p className="font-data text-[10px] text-mauve uppercase tracking-widest">Your mailbox is empty.</p>
                  </div>
                ) : (
                  letters
                    .filter(l => tab === 'inbox' ? l.from !== guest?.name : l.from === guest?.name)
                    .map(lettr => (
                      <div
                        key={lettr.id}
                        onClick={() => handleSelectLetter(lettr)}
                        className={`p-4 bg-[#2A1810] border border-[#1A1008] hover:border-brass/40 cursor-pointer transition-all flex justify-between items-center ${
                          !lettr.isRead && tab === 'inbox' ? 'border-l-4 border-l-dusty-rose' : ''
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="font-data text-xs text-smoke font-semibold">
                            {tab === 'inbox' ? `From: ${lettr.from}` : `To: ${lettr.to}`}
                          </p>
                          <p className="font-data text-[9px] text-mauve">{lettr.date}</p>
                          <p className="font-body text-[11px] text-smoke/50 line-clamp-1 italic">
                            "{lettr.content}"
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {lettr.sealed && (
                            <div className="w-5 h-5 rounded-full bg-red-800 border border-red-900 shadow-inner flex items-center justify-center opacity-85">
                              <span className="font-display text-[7px] text-red-950 font-bold">E</span>
                            </div>
                          )}
                          <span className="font-data text-[9px] text-brass group-hover:underline">Read →</span>
                        </div>
                      </div>
                    ))
                )}
              </div>
            )}
          </div>

          {/* Lore drawer (Side panel) */}
          <div className="w-[180px] bg-[#1F100A] border border-[#1A1008] p-4 flex flex-col justify-between hidden md:flex">
            <div>
              <h4 className="font-display text-[11px] text-brass tracking-wider uppercase mb-2">Lore & Stationery</h4>
              <p className="font-body text-[10px] text-mauve leading-relaxed">
                Welcome to the Hotel Eclipse Post Office. Here you can send letters to other suites.
              </p>
              <div className="w-8 h-px bg-brass/35 my-3" />
              <p className="font-body text-[10px] text-mauve leading-relaxed italic">
                "Some letters written here remain for decades, sealed in wax, waiting for the right guest."
              </p>
            </div>
            <div className="border-t border-[#1A1008] pt-3 text-center">
              <span className="font-data text-[8px] text-mauve uppercase tracking-widest">Room Key Post Office</span>
            </div>
          </div>
        </div>
      </div>

      {/* Styled Animations */}
      <style>{`
        @keyframes stampDown {
          0% { transform: translateY(-300px) scale(0.9); }
          40% { transform: translateY(0px) scale(1.05); }
          50% { transform: translateY(2px) scale(1); }
          65% { transform: translateY(-5px) scale(1); }
          100% { transform: translateY(-300px) scale(0.9); }
        }
        @keyframes waxExpand {
          0% { transform: scale(0.2); opacity: 0; }
          40% { transform: scale(0.95); opacity: 0.8; }
          50% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-stampDown {
          animation: stampDown 1.8s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }
        .animate-waxExpand {
          animation: waxExpand 1.8s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }
      `}</style>
    </div>
  );
}
