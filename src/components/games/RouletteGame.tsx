import React, { useState, useRef } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface RouletteGameProps {
  onClose: () => void;
  onUnlock: (msg: string) => void;
}

const WHEEL_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

export default function RouletteGame({ onClose, onUnlock }: RouletteGameProps) {
  const { playSFX } = useAudio();
  
  // Chip Balance
  const [balance, setBalance] = useState(100);
  const [currentBetVal, setCurrentBetVal] = useState(10); // Chip value selected (5, 10, 25)
  const [bets, setBets] = useState<Record<string, number>>({}); // bet type -> amount
  
  // Wheel State
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winningNumber, setWinningNumber] = useState<number | null>(null);
  const [winningColor, setWinningColor] = useState<'red' | 'black' | 'green' | null>(null);
  const [winStatus, setWinStatus] = useState<string | null>(null);
  
  const isUnlockedHighRoller = useRef(false);
  const isUnlockedLucky7 = useRef(false);

  // Red and black numbers arrays
  const reds = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  const blacks = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

  const handlePlaceBet = (betType: string) => {
    if (spinning) return;
    if (balance < currentBetVal) {
      playSFX('key'); // error buzzer click
      return;
    }

    playSFX('click');
    setBalance(prev => prev - currentBetVal);
    setBets(prev => ({
      ...prev,
      [betType]: (prev[betType] || 0) + currentBetVal
    }));
  };

  const handleClearBets = () => {
    if (spinning) return;
    playSFX('click');
    const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);
    setBalance(prev => prev + totalBet);
    setBets({});
  };

  const handleSpin = () => {
    const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);
    if (totalBet === 0 || spinning) return;

    setSpinning(true);
    setWinningNumber(null);
    setWinningColor(null);
    setWinStatus(null);
    playSFX('click');

    // 1. Choose winning number immediately
    const num = Math.floor(Math.random() * 37); // 0 to 36
    const winIdx = WHEEL_NUMBERS.indexOf(num);
    const anglePerSector = 360 / 37;

    // 2. Calculate the exact target angle so that slot lands at the 12 o'clock pointer
    const currentNormalized = wheelRotation % 360;
    const targetNormalized = 360 - (winIdx * anglePerSector);
    let diff = targetNormalized - currentNormalized;
    if (diff <= 0) diff += 360;

    // Spin at least 6 full rotations (2160 deg) and ease down to the target angle
    const targetAngle = wheelRotation + diff + (6 * 360);
    setWheelRotation(targetAngle);

    // Audio clicks during wheel rotation (faster clicks at first, decelerating)
    let clickCount = 0;
    const clickInterval = setInterval(() => {
      if (clickCount < 24) {
        playSFX('click');
        clickCount++;
      } else {
        clearInterval(clickInterval);
      }
    }, 120);

    setTimeout(() => {
      clearInterval(clickInterval);
      
      setWinningNumber(num);
      const isRed = reds.includes(num);
      const isBlack = blacks.includes(num);
      const isGreen = num === 0;
      const colorName = isGreen ? 'green' : isRed ? 'red' : 'black';
      setWinningColor(colorName);

      // Resolve bets
      let winnings = 0;
      const isEven = num !== 0 && num % 2 === 0;
      const isOdd = num !== 0 && num % 2 !== 0;

      Object.entries(bets).forEach(([betType, betVal]) => {
        if (betType === 'red' && isRed) winnings += betVal * 2;
        else if (betType === 'black' && isBlack) winnings += betVal * 2;
        else if (betType === 'even' && isEven) winnings += betVal * 2;
        else if (betType === 'odd' && isOdd) winnings += betVal * 2;
        else if (betType === 'zero' && num === 0) winnings += betVal * 36;
        else if (betType === 'seven' && num === 7) winnings += betVal * 36;
      });

      setBalance(prev => prev + winnings);
      setBets({});
      setSpinning(false);

      if (winnings > 0) {
        playSFX('secret');
        setWinStatus(`Congratulations! You won ${winnings} chips. (Wager return: +${winnings - totalBet})`);
      } else {
        playSFX('key'); // Thud click
        setWinStatus(`You lost your bet. Better luck next spin!`);
      }

      // Check secrets
      const newBalance = balance - totalBet + winnings;
      if (newBalance >= 250 && !isUnlockedHighRoller.current) {
        isUnlockedHighRoller.current = true;
        onUnlock('High Roller Secret! Balance reached 250. You received the "High Roller" VIP stamp on your passport!');
      }

      if (num === 7 && bets['seven'] > 0 && !isUnlockedLucky7.current) {
        isUnlockedLucky7.current = true;
        onUnlock('Lucky 7 Secret! You won on number 7. Code unlocked: "ECLIPSE-SUNSET-1974"');
      }

    }, 3000); // Wait 3.0s for the transition
  };

  // SVG drawing helpers
  const cx = 100;
  const cy = 100;
  const rOut = 90;
  const rIn = 62;
  const anglePerSector = 360 / 37;

  const getArcPath = (i: number) => {
    // Slot 0 starts centered at -90 deg
    const startAngleDeg = i * anglePerSector - 90 - anglePerSector / 2;
    const endAngleDeg = (i + 1) * anglePerSector - 90 - anglePerSector / 2;
    
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const sRad = toRad(startAngleDeg);
    const eRad = toRad(endAngleDeg);
    
    const x1Out = cx + rOut * Math.cos(sRad);
    const y1Out = cy + rOut * Math.sin(sRad);
    const x2Out = cx + rOut * Math.cos(eRad);
    const y2Out = cy + rOut * Math.sin(eRad);
    
    const x1In = cx + rIn * Math.cos(eRad);
    const y1In = cy + rIn * Math.sin(eRad);
    const x2In = cx + rIn * Math.cos(sRad);
    const y2In = cy + rIn * Math.sin(sRad);
    
    return `M ${x1Out} ${y1Out} A ${rOut} ${rOut} 0 0 1 ${x2Out} ${y2Out} L ${x1In} ${y1In} A ${rIn} ${rIn} 0 0 0 ${x2In} ${y2In} Z`;
  };

  const getTextCoords = (i: number) => {
    const startAngleDeg = i * anglePerSector - 90 - anglePerSector / 2;
    const midAngle = startAngleDeg + anglePerSector / 2;
    const textRadius = (rIn + rOut) / 2 + 1;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    
    return {
      x: cx + textRadius * Math.cos(toRad(midAngle)),
      y: cy + textRadius * Math.sin(toRad(midAngle)),
      rotate: midAngle + 90
    };
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/80 backdrop-blur-sm" onClick={onClose} />

      {/* Casino Board Cabinet */}
      <div className="relative max-w-[620px] w-[95vw] bg-[#1A0A0A] border-[10px] border-[#3D1F1F] p-6 shadow-deep flex flex-col items-center"
        style={{
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8), 0 20px 50px rgba(0,0,0,0.6)',
        }}>
        
        {/* Felt header */}
        <h3 className="font-display text-xl text-brass text-shadow-neon-pink tracking-widest uppercase mb-1">OCEAN TWILIGHT CASINO</h3>
        <p className="font-body text-[10px] text-mauve uppercase tracking-widest mb-4">Roulette Lounge</p>

        {/* Display balance & Bets */}
        <div className="flex justify-between w-full max-w-[460px] bg-noir/70 border border-mauve/20 px-4 py-2 text-xs font-data mb-6">
          <span className="text-brass font-semibold">BALANCE: {balance} CHIPS</span>
          <span className="text-smoke">ACTIVE BETS: {Object.values(bets).reduce((a, b) => a + b, 0)}</span>
        </div>

        <div className="flex flex-col md:flex-row gap-6 w-full items-center justify-center">
          
          {/* Visual Roulette Wheel Container */}
          <div className="relative w-[230px] h-[230px] rounded-full border-4 border-brass/45 flex items-center justify-center bg-[#0d0707] shadow-deep">
            {/* Top Pointer Needle */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none drop-shadow-md">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 22 L5 8 L19 8 Z" fill="#C9A84C" stroke="#FFF" strokeWidth="1.5" />
                <circle cx="12" cy="8" r="2.5" fill="#FFF" />
              </svg>
            </div>

            {/* Spinning SVG ring */}
            <svg
              viewBox="0 0 200 200"
              className="absolute w-[218px] h-[218px]"
              style={{
                transform: `rotate(${wheelRotation}deg)`,
                transition: spinning ? 'transform 3.0s cubic-bezier(0.12, 0.85, 0.15, 1)' : 'none',
              }}
            >
              {/* Wooden Outer Rim */}
              <circle cx="100" cy="100" r="95" fill="none" stroke="#2b1414" strokeWidth="10" />
              <circle cx="100" cy="100" r="91" fill="none" stroke="#C9A84C" strokeWidth="0.8" />

              {/* Number Slots */}
              {WHEEL_NUMBERS.map((num, i) => {
                const isRedSlot = reds.includes(num);
                const isGreenSlot = num === 0;
                const slotColor = isGreenSlot ? '#1B5E20' : isRedSlot ? '#B71C1C' : '#121214';
                const textCoords = getTextCoords(i);
                
                return (
                  <g key={num}>
                    <path
                      d={getArcPath(i)}
                      fill={slotColor}
                      stroke="#C9A84C"
                      strokeWidth="0.4"
                    />
                    <text
                      x={textCoords.x}
                      y={textCoords.y}
                      fill="#EAEAEA"
                      fontSize="6.5"
                      fontFamily="'Courier New', monospace"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${textCoords.rotate}, ${textCoords.x}, ${textCoords.y})`}
                    >
                      {num}
                    </text>
                  </g>
                );
              })}

              {/* Gold Spindle Spikes */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
                const angle = (i * 45 * Math.PI) / 180;
                const x2 = cx + 45 * Math.cos(angle);
                const y2 = cy + 45 * Math.sin(angle);
                return (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={x2}
                    y2={y2}
                    stroke="rgba(201, 168, 76, 0.4)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Central Gold Cone */}
              <circle cx="100" cy="100" r="28" fill="url(#brass-grad)" stroke="#C9A84C" strokeWidth="1" />
              <circle cx="100" cy="100" r="12" fill="#1A0A0A" />
              
              {/* Gradients */}
              <defs>
                <radialGradient id="brass-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFE082" />
                  <stop offset="60%" stopColor="#C9A84C" />
                  <stop offset="100%" stopColor="#8D6E63" />
                </radialGradient>
              </defs>
            </svg>

            {/* Inner Center display (does not rotate) */}
            <div className="w-12 h-12 rounded-full bg-zinc-950 flex flex-col items-center justify-center relative z-10 shadow-md border border-brass/40">
              {spinning ? (
                <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              ) : winningNumber !== null ? (
                <span className="font-data text-sm text-brass font-bold leading-none">{winningNumber}</span>
              ) : (
                <span className="text-brass text-xs">◆</span>
              )}
            </div>
          </div>

          {/* Betting Felt Board */}
          <div className="flex-1 flex flex-col gap-2 w-full max-w-[280px]">
            {/* Betting Grid Rows */}
            <div className="grid grid-cols-2 gap-2 font-data text-[10px]">
              <button
                onClick={() => handlePlaceBet('red')}
                className="py-3 bg-red-700 hover:bg-red-650 text-white rounded-sm border border-red-900 transition-colors flex flex-col items-center justify-center relative"
              >
                <span>RED (2x)</span>
                {bets['red'] > 0 && <span className="absolute -top-1.5 -right-1.5 bg-brass text-noir rounded-full px-1 py-0.5 text-[8px] font-bold shadow-md">{bets['red']}</span>}
              </button>

              <button
                onClick={() => handlePlaceBet('black')}
                className="py-3 bg-zinc-950 hover:bg-zinc-900 text-white rounded-sm border border-black transition-colors flex flex-col items-center justify-center relative"
              >
                <span>BLACK (2x)</span>
                {bets['black'] > 0 && <span className="absolute -top-1.5 -right-1.5 bg-brass text-noir rounded-full px-1 py-0.5 text-[8px] font-bold shadow-md">{bets['black']}</span>}
              </button>

              <button
                onClick={() => handlePlaceBet('even')}
                className="py-3 bg-zinc-800 hover:bg-zinc-700 text-smoke rounded-sm border border-zinc-900 transition-colors flex flex-col items-center justify-center relative"
              >
                <span>EVEN (2x)</span>
                {bets['even'] > 0 && <span className="absolute -top-1.5 -right-1.5 bg-brass text-noir rounded-full px-1 py-0.5 text-[8px] font-bold shadow-md">{bets['even']}</span>}
              </button>

              <button
                onClick={() => handlePlaceBet('odd')}
                className="py-3 bg-zinc-800 hover:bg-zinc-700 text-smoke rounded-sm border border-zinc-900 transition-colors flex flex-col items-center justify-center relative"
              >
                <span>ODD (2x)</span>
                {bets['odd'] > 0 && <span className="absolute -top-1.5 -right-1.5 bg-brass text-noir rounded-full px-1 py-0.5 text-[8px] font-bold shadow-md">{bets['odd']}</span>}
              </button>
            </div>

            {/* Zero & Seven bets */}
            <div className="grid grid-cols-2 gap-2 font-data text-[10px]">
              <button
                onClick={() => handlePlaceBet('zero')}
                className="py-3 bg-green-700 hover:bg-green-650 text-white rounded-sm border border-green-900 transition-colors flex flex-col items-center justify-center relative"
              >
                <span>ZERO (36x)</span>
                {bets['zero'] > 0 && <span className="absolute -top-1.5 -right-1.5 bg-brass text-noir rounded-full px-1 py-0.5 text-[8px] font-bold shadow-md">{bets['zero']}</span>}
              </button>

              <button
                onClick={() => handlePlaceBet('seven')}
                className="py-3 bg-yellow-600 hover:bg-yellow-550 text-noir rounded-sm border border-yellow-800 transition-colors flex flex-col items-center justify-center relative font-semibold"
              >
                <span>LUCKY 7 (36x)</span>
                {bets['seven'] > 0 && <span className="absolute -top-1.5 -right-1.5 bg-brass text-noir rounded-full px-1 py-0.5 text-[8px] font-bold shadow-md">{bets['seven']}</span>}
              </button>
            </div>
          </div>
        </div>

        {/* Win / Loss Visual Badge Announcement */}
        {winningNumber !== null && (
          <div className="mt-6 flex flex-col items-center justify-center w-full max-w-[460px] p-4 bg-noir/85 border border-mauve/25 rounded-md shadow-inner">
            <span className="font-display text-[9px] text-mauve uppercase tracking-[0.2em] mb-2">Result</span>
            <div className="flex items-center gap-3">
              {/* Color indicator badge */}
              <div
                className={`w-12 h-12 rounded-full border-2 border-brass flex items-center justify-center shadow-lg font-data text-lg font-bold text-white uppercase`}
                style={{
                  background: winningColor === 'green' ? '#1B5E20' : winningColor === 'red' ? '#B71C1C' : '#1C1C1F'
                }}
              >
                {winningNumber}
              </div>
              <div className="flex flex-col">
                <span className="font-data text-xs text-smoke font-bold uppercase tracking-wider">
                  Landed on: <span style={{ color: winningColor === 'green' ? '#4CAF50' : winningColor === 'red' ? '#FF5252' : '#B0BEC5' }}>
                    {winningColor} {winningNumber}
                  </span>
                </span>
                {winStatus && <span className="font-body text-[11px] text-mauve mt-0.5">{winStatus}</span>}
              </div>
            </div>
          </div>
        )}

        {/* Bets controls & spin */}
        <div className="flex gap-4 w-full justify-center mt-6 max-w-[460px]">
          {/* Chip selector */}
          <div className="flex items-center gap-2 border border-mauve/20 px-3 py-1 rounded-sm bg-noir/50">
            <span className="font-data text-[8px] text-mauve uppercase">Chip Size:</span>
            {[5, 10, 25].map(v => (
              <button
                key={v}
                onClick={() => { setCurrentBetVal(v); playSFX('click'); }}
                className={`w-7 h-7 rounded-full border font-data text-[10px] font-bold flex items-center justify-center shadow-md transition-all ${
                  currentBetVal === v ? 'bg-brass border-white text-noir scale-110' : 'bg-zinc-800 border-zinc-700 text-smoke opacity-60'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            onClick={handleClearBets}
            disabled={spinning || Object.keys(bets).length === 0}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-smoke border border-zinc-700 font-data text-[10px] uppercase tracking-wider disabled:opacity-40"
          >
            Clear Bets
          </button>

          <button
            onClick={handleSpin}
            disabled={spinning || Object.keys(bets).length === 0}
            className="flex-1 px-4 py-2 brass-metallic hover:opacity-90 text-noir font-data text-[10px] uppercase tracking-wider font-semibold shadow-brass disabled:opacity-40"
          >
            {spinning ? 'Spinning...' : 'Spin!'}
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-6 font-data text-[10px] text-mauve hover:text-smoke uppercase tracking-wider"
        >
          Leave Roulette Table
        </button>
      </div>
    </div>
  );
}
