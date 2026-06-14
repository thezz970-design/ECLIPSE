import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { GuestState } from '@/types';
import { TRAITS } from '@/types';
import { getGuest, setGuest, clearGuest } from '@/lib/storage';

interface GuestContextType {
  guest: GuestState | null;
  isCheckedIn: boolean;
  checkIn: (name: string, trait: string, photoDataUrl: string) => void;
  updateRoom: (roomId: string | null) => void;
  updateProfile: (updates: Partial<GuestState>) => void;
  signOut: () => void;
}

const GuestContext = createContext<GuestContextType | null>(null);

export function GuestProvider({ children }: { children: React.ReactNode }) {
  const [guest, setGuestState] = useState<GuestState | null>(null);

  useEffect(() => {
    const stored = getGuest();
    if (stored) setGuestState(stored);
  }, []);

  const checkIn = useCallback((name: string, trait: string, photoDataUrl: string) => {
    const passportId = `EC-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}-${String(new Date().getFullYear()).slice(-2)}`;
    const newGuest: GuestState = {
      name: name.trim(),
      trait: TRAITS.includes(trait as any) ? trait : TRAITS[0],
      photoDataUrl,
      roomId: null,
      checkInDate: new Date().toISOString(),
      passportId,
    };
    setGuest(newGuest);
    setGuestState(newGuest);
  }, []);

  const updateRoom = useCallback((roomId: string | null) => {
    setGuestState(prev => {
      if (!prev) return prev;
      const currentOwned = prev.ownedRoomIds || [];
      const newOwned = roomId && !currentOwned.includes(roomId) ? [...currentOwned, roomId] : currentOwned;
      const updated = { ...prev, roomId, ownedRoomIds: newOwned };
      setGuest(updated);
      return updated;
    });
  }, []);

  const updateProfile = useCallback((updates: Partial<GuestState>) => {
    setGuestState(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      setGuest(updated);
      return updated;
    });
  }, []);

  const signOut = useCallback(() => {
    clearGuest();
    setGuestState(null);
  }, []);

  return (
    <GuestContext.Provider value={{
      guest,
      isCheckedIn: !!guest,
      checkIn,
      updateRoom,
      updateProfile,
      signOut,
    }}>
      {children}
    </GuestContext.Provider>
  );
}

export function useGuest() {
  const ctx = useContext(GuestContext);
  if (!ctx) throw new Error('useGuest must be used within GuestProvider');
  return ctx;
}
