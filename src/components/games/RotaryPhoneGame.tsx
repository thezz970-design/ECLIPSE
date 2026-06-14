import React, { useState } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface RotaryPhoneGameProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

export default function RotaryPhoneGame({ onClose, onUnlock }: RotaryPhoneGameProps) {
  const { playSFX } = useAudio();
  const [dialed, setDialed] = useState('');
  const [response, setResponse] = useState('');
  const [rotating, setRotating] = useState<number | null>(null);

  const handleDial = (num: number) => {
    if (rotating !== null || dialed.length >= 3) return;

    playSFX('dial');
    setRotating(num);

    setTimeout(() => {
      setRotating(null);
      const newDialed = dialed + num;
      setDialed(newDialed);

      // Trigger automatic call response when 3 digits are dialed
      if (newDialed.length === 3) {
        if (newDialed === '101') {
          setResponse("Click... 'This is the Novelist. I have hidden the missing ledger pages inside the Lobby mailbox drawers. Find them.' Clack.");
          playSFX('typewriter-bell');
          onUnlock("Room 101 Connection: 'Find the ledger pages in the Lobby mailbox.'");
        } else if (newDialed === '001') {
          setResponse("Hum... 'Penthouse butler line. The skies hold the key. Align the telescope to the golden star.' Static.");
          playSFX('secret');
          onUnlock("Room 001 Connection: 'Align the telescope to the golden star.'");
        } else if (newDialed === '974') {
          setResponse("Clunk... 'Welcome, Founder. The Eclipse has been waiting for your return. The Penthouse is now unlocked.'");
          playSFX('secret');
          onUnlock("Founder's Secret Unlocked: The hotel welcomes its creator. The Penthouse key is active.");
        } else if (newDialed === '104') {
          setResponse("Saxophone echoes... 'Jazz Suite. Play the record at 45 RPM to sync the vinyl and reveal the hidden key.' Clank.");
          playSFX('secret');
          onUnlock("Room 104 Connection: 'Play the record at 45 RPM to reveal the hidden key.'");
        } else if (newDialed === '077') {
          setResponse("Coins clinking... 'Casino Cage. Exceed 250 chips at the Roulette table and the High Roller VIP stamp is yours!' Static.");
          playSFX('secret');
          onUnlock("Room 077 Connection: 'Exceed 250 chips at roulette for the VIP seal.'");
        } else if (newDialed === '303') {
          setResponse("Wind blowing... 'Smoke Lounge. The secret card lies in the ashes. The keyword is ECLIPSE-AMBER.' Click.");
          playSFX('secret');
          onUnlock("Room 303 Connection: 'The secret lounge code is ECLIPSE-AMBER.'");
        } else if (newDialed === '212') {
          setResponse("Waves crashing... 'Palm Garden. Repeat the melody of the beach shells to unlock the secret.' Static.");
          playSFX('secret');
          onUnlock("Room 212 Connection: 'Repeat the melody of the beach shells.'");
        } else if (newDialed === '418') {
          setResponse("Cabinet hums... 'Arcade. Play Pong, beat the machine, and claim the high score stamp on your passport!' Beep.");
          playSFX('secret');
          onUnlock("Room 418 Connection: 'Get the high score at the arcade to earn the stamp.'");
        } else if (newDialed === '205') {
          setResponse("Papers rustling... 'Whispering Archives. Red circles on the Florida maps mark coordinates 4, 8, 2.' Static.");
          playSFX('secret');
          onUnlock("Room 205 Connection: 'Filing coordinates are 4, 8, 2.'");
        } else if (newDialed === '044') {
          setResponse("Projector hums... 'Neon Rose Cinema. The starlet disappeared during the 1974 eclipse. Film code is ECLIPSE-STAR-44.' Click.");
          playSFX('secret');
          onUnlock("Room 044 Connection: 'Cinema project code is ECLIPSE-STAR-44.'");
        } else if (newDialed === '110') {
          setResponse("Bubbling sizzle... 'Alchemist Den. Combine 1 part sulfur, 2 parts mercury, 1 part salt: ECLIPSE-GOLD-7.' Sizzle.");
          playSFX('secret');
          onUnlock("Room 110 Connection: 'Alchemical formula is ECLIPSE-GOLD-7.'");
        } else if (newDialed === '999' || newDialed === '911') {
          setResponse("Bell rings... 'Front Desk. Welcome to Hotel Eclipse. All suites are digital domains. Enjoy your stay.' Ding.");
          playSFX('bell');
          onUnlock("Concierge Connection: 'Welcome to the Eclipse.'");
        } else if (newDialed === '000') {
          setResponse("Grandfather clock ticks... 'Midnight Hour. At midnight, the eclipse begins and Room 000 opens.' Clack.");
          playSFX('bell');
          onUnlock("Midnight Connection: 'Midnight triggers the eclipse event.'");
        } else {
          setResponse("Beep... Beep... 'We are sorry, the number you have dialed is not in service.'");
          playSFX('key');
        }
      }
    }, 800);
  };

  const handleReset = () => {
    setDialed('');
    setResponse('');
    playSFX('click');
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Phone Case */}
      <div className="relative max-w-[420px] w-[90vw] bg-velvet border-2 border-brass/30 p-8 shadow-deep flex flex-col items-center">
        <h3 className="font-display text-xl text-parchment mb-2 text-shadow-neon-pink">ROTARY TELEPHONE</h3>
        <p className="font-body text-xs text-mauve text-center mb-6">
          Dial a 3-digit code to connect to other hotel suites or services.
        </p>

        {/* Display Screen */}
        <div className="w-full bg-noir/70 border border-mauve/20 p-4 rounded-md mb-6 flex flex-col items-center justify-center min-h-[90px]">
          <span className="font-data text-xl text-smoke tracking-[0.2em] font-semibold">
            {dialed || '---'}
          </span>
          {response && (
            <p className="font-data text-[10px] text-dusty-rose text-center mt-3 leading-relaxed max-w-[280px]">
              {response}
            </p>
          )}
        </div>

        {/* Rotary Dial Wheel */}
        <div className="relative w-[220px] h-[220px] rounded-full bg-zinc-900 border-4 border-zinc-800 shadow-inner flex items-center justify-center">

          {/* Finger Stop Bracket */}
          <div className="absolute top-[138px] right-[42px] w-1.5 h-6 bg-zinc-400 rounded-sm z-20 origin-top rotate-12" />

          {/* Central Dialing Disk */}
          <div
            className="w-[190px] h-[190px] rounded-full bg-zinc-850 shadow-md relative z-10 flex items-center justify-center"
            style={{
              transform: rotating !== null ? `rotate(${rotating * 28}deg)` : 'rotate(0deg)',
              transition: rotating !== null ? 'transform 0.7s cubic-bezier(0.25, 1, 0.5, 1)' : 'transform 0.3s ease-out'
            }}
          >
            {/* 10 holes */}
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num, i) => {
              // Position angles around the dial
              const angle = ((i * 30 + 40) * Math.PI) / 180;
              const x = Math.cos(angle) * 65;
              const y = Math.sin(angle) * 65;

              return (
                <button
                  key={num}
                  onClick={() => handleDial(num)}
                  disabled={rotating !== null}
                  className="absolute w-9 h-9 rounded-full bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 border border-zinc-950 flex items-center justify-center font-data text-sm text-brass shadow-inner hover:text-smoke transition-colors"
                  style={{
                    transform: `translate(${x}px, ${y}px)`,
                  }}
                >
                  {num}
                </button>
              );
            })}

            {/* Inner Center logo */}
            <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-800 shadow-md flex items-center justify-center">
              <span className="font-data text-[7px] text-mauve uppercase tracking-widest">ECLIPSE</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 w-full mt-6">
          <button
            onClick={handleReset}
            className="flex-1 py-2 bg-mahogany/40 border border-mahogany text-smoke font-data text-[10px] uppercase tracking-wider hover:bg-mahogany/60 transition-colors"
          >
            Clear Line
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-zinc-800 border border-zinc-700 text-smoke font-data text-[10px] uppercase tracking-wider hover:bg-zinc-700 transition-colors"
          >
            Hang Up
          </button>
        </div>
      </div>
    </div>
  );
}
