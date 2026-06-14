import React, { useState } from 'react';
import { useAudio } from '@/contexts/AudioContext';

interface StripeCheckoutProps {
  roomName: string;
  price: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function StripeCheckout({ roomName, price, onSuccess, onCancel }: StripeCheckoutProps) {
  const { playSFX } = useAudio();
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholder, setCardholder] = useState('');
  
  const [stage, setStage] = useState<'idle' | 'dialing' | 'processing' | 'printing' | 'success'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardNumber(formatCardNumber(e.target.value));
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
    }
    return v;
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setExpiry(formatExpiry(e.target.value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.replace(/\s+/g, '').length < 16) {
      setErrorMsg('Invalid card number length.');
      playSFX('key');
      return;
    }
    if (expiry.length < 5) {
      setErrorMsg('Invalid expiry date.');
      playSFX('key');
      return;
    }
    if (cvv.length < 3) {
      setErrorMsg('Invalid CVV.');
      playSFX('key');
      return;
    }
    if (!cardholder.trim()) {
      setErrorMsg('Cardholder name required.');
      playSFX('key');
      return;
    }

    setErrorMsg('');
    setStage('dialing');
    playSFX('terminal-dial');

    // Dialing sequence
    setTimeout(() => {
      setStage('processing');
      // Typewriter clicks simulating printing
      let clickCount = 0;
      const clickInterval = setInterval(() => {
        if (clickCount < 12) {
          playSFX('typewriter');
          clickCount++;
        } else {
          clearInterval(clickInterval);
        }
      }, 150);

      setTimeout(() => {
        clearInterval(clickInterval);
        setStage('printing');
        playSFX('receipt-tear');

        setTimeout(() => {
          setStage('success');
          playSFX('secret');
          setTimeout(() => {
            onSuccess();
          }, 1500);
        }, 1200);
      }, 1500);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir/90 backdrop-blur-md" />

      {/* Retro Payment Terminal Cabinet */}
      <div className="relative max-w-[440px] w-[90vw] bg-[#221712] border-8 border-[#1A100B] p-6 shadow-deep flex flex-col items-center rounded-lg"
        style={{
          boxShadow: 'inset 0 0 40px rgba(0,0,0,0.9), 0 25px 60px rgba(0,0,0,0.85)',
          borderImage: 'radial-gradient(ellipse at center, #3d2b20 0%, #170b05 100%) 8'
        }}>
        
        {/* Terminal Header */}
        <h4 className="font-display text-base text-brass tracking-[0.15em] uppercase mb-1">ECLIPSE SECURE TRANSIT</h4>
        <p className="font-data text-[8px] text-mauve uppercase tracking-widest mb-4">Brass Credit Slider Terminal v1.74</p>

        {stage === 'idle' && (
          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            <div className="bg-noir/70 border border-mauve/25 px-4 py-2 font-data text-xs flex justify-between rounded-sm">
              <span className="text-mauve">ITEM: {roomName.toUpperCase()}</span>
              <span className="text-brass font-bold">${price.toFixed(2)} USD</span>
            </div>

            {errorMsg && (
              <p className="font-data text-[9px] text-red-400 bg-red-950/20 border border-red-900/35 py-1 px-3 text-center rounded-sm">
                {errorMsg}
              </p>
            )}

            {/* Inputs */}
            <div className="flex flex-col gap-3 font-data text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-mauve uppercase tracking-wider">Cardholder Name</label>
                <input
                  type="text"
                  placeholder="E.g. ALDOUS HUXLEY"
                  value={cardholder}
                  onChange={e => setCardholder(e.target.value.toUpperCase())}
                  className="w-full h-9 bg-noir/50 border border-mauve/20 px-3 text-smoke focus:border-brass outline-none rounded-sm uppercase font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-mauve uppercase tracking-wider">16-Digit Card Number</label>
                <input
                  type="text"
                  maxLength={19}
                  placeholder="0000 0000 0000 0000"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  className="w-full h-9 bg-noir/50 border border-mauve/20 px-3 text-smoke focus:border-brass outline-none rounded-sm font-semibold tracking-wider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-mauve uppercase tracking-wider">Expiry Date</label>
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={handleExpiryChange}
                    className="w-full h-9 bg-noir/50 border border-mauve/20 px-3 text-smoke focus:border-brass outline-none rounded-sm font-semibold text-center"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-mauve uppercase tracking-wider">Security CVV</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="***"
                    value={cvv}
                    onChange={e => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full h-9 bg-noir/50 border border-mauve/20 px-3 text-smoke focus:border-brass outline-none rounded-sm font-semibold text-center tracking-widest"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mt-4">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-smoke border border-zinc-700 font-data text-[10px] uppercase tracking-wider transition-colors rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 brass-metallic hover:opacity-90 text-noir font-data text-[10px] uppercase tracking-wider font-bold shadow-brass transition-opacity rounded-sm"
              >
                Authorize Slider
              </button>
            </div>
          </form>
        )}

        {stage !== 'idle' && (
          <div className="w-full min-h-[220px] flex flex-col items-center justify-center gap-6 py-6 font-data text-xs text-smoke">
            {stage === 'dialing' && (
              <div className="flex flex-col items-center gap-4 animate-pulse">
                <div className="w-8 h-8 rounded-full border-4 border-brass border-t-transparent animate-spin" />
                <span className="text-brass font-semibold uppercase tracking-widest">Dialing Terminal...</span>
                <span className="text-[9px] text-mauve uppercase">Connecting via 1200 Baud Modem</span>
              </div>
            )}

            {stage === 'processing' && (
              <div className="flex flex-col items-center gap-4">
                <div className="w-8 h-8 rounded-full border-4 border-mint border-t-transparent animate-spin" />
                <span className="text-mint font-semibold uppercase tracking-widest">Authorizing Funds...</span>
                <span className="text-[9px] text-mauve uppercase">Transmitting transaction payload</span>
              </div>
            )}

            {stage === 'printing' && (
              <div className="w-full max-w-[280px] bg-[#FAF8F5] border border-zinc-400 p-4 text-zinc-900 shadow-deep rounded-sm relative overflow-hidden animate-in slide-in-from-top-12 duration-1000 flex flex-col items-center">
                {/* Visual receipt paper cut line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-dashed border-b border-zinc-300" style={{ backgroundImage: 'linear-gradient(to right, #ccc 33%, rgba(255,255,255,0) 0%)', backgroundSize: '4px 1px', backgroundRepeat: 'repeat-x' }} />
                <span className="font-display text-[9px] font-bold text-center tracking-wider text-zinc-800">HOTEL ECLIPSE</span>
                <span className="font-data text-[7px] text-zinc-500 uppercase mt-1 text-center">Receipt Reference #EC-{(Math.random()*9999).toFixed(0)}</span>
                <div className="w-full h-px bg-zinc-300 my-2 border-dashed" />
                <div className="w-full flex justify-between text-[8px] font-mono leading-relaxed px-2">
                  <span>ROOM {roomName.toUpperCase()} KEY</span>
                  <span>${price.toFixed(2)}</span>
                </div>
                <div className="w-full h-px bg-zinc-300 my-2 border-dashed" />
                <div className="w-full flex justify-between text-[9px] font-mono font-bold px-2">
                  <span>TOTAL PAID</span>
                  <span>${price.toFixed(2)}</span>
                </div>
                <div className="w-full h-px bg-zinc-300 my-2" />
                <span className="font-data text-[8px] text-green-700 uppercase tracking-widest font-bold">APPROVED ✓</span>
              </div>
            )}

            {stage === 'success' && (
              <div className="flex flex-col items-center gap-4 animate-in zoom-in-95 duration-300 text-center">
                <div className="w-12 h-12 rounded-full bg-green-950/40 border border-green-500 flex items-center justify-center text-green-400 text-xl font-bold shadow-lg shadow-green-500/10">
                  ✓
                </div>
                <span className="text-green-400 font-semibold uppercase tracking-widest">Payment Completed</span>
                <span className="text-[10px] text-mauve">Your room key has been stamped and registered!</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
