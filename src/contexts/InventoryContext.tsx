import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { RoomInventory } from '@/types';
import { getInventory, setInventory, generateInventory } from '@/lib/storage';

interface InventoryContextType {
  inventory: RoomInventory;
  purchaseRoom: (roomId: string) => boolean;
  getTicker: (roomId: string) => string;
  isOwned: (roomId: string) => boolean;
}

const InventoryContext = createContext<InventoryContextType | null>(null);

export function InventoryProvider({ children, ownedRoomIds }: { children: React.ReactNode; ownedRoomIds: string[] }) {
  const [inventory, setInv] = useState<RoomInventory>(() => {
    const stored = getInventory();
    const generated = generateInventory();
    return stored ? { ...generated, ...stored } : generated;
  });
  const ownedRef = useRef(ownedRoomIds);
  ownedRef.current = ownedRoomIds;

  useEffect(() => {
    setInventory(inventory);
  }, [inventory]);

  // Random walk guestsInside every 45s
  useEffect(() => {
    const interval = setInterval(() => {
      setInv(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(id => {
          const change = Math.random() > 0.5 ? 1 : -1;
          next[id] = {
            ...next[id],
            guestsInside: Math.max(0, Math.min(20, next[id].guestsInside + change)),
            lastUpdated: new Date().toISOString(),
          };
        });
        return next;
      });
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  const purchaseRoom = useCallback((roomId: string) => {
    let success = false;
    setInv(prev => {
      if (!prev[roomId] || prev[roomId].keysRemaining <= 0) return prev;
      success = true;
      return {
        ...prev,
        [roomId]: {
          ...prev[roomId],
          keysRemaining: prev[roomId].keysRemaining - 1,
          lastUpdated: new Date().toISOString(),
        },
      };
    });
    return success;
  }, []);

  const getTicker = useCallback((roomId: string) => {
    const inv = inventory[roomId];
    if (!inv) return 'No data available';
    const keysText = inv.keysRemaining === 0 ? 'Sold out' : `${inv.keysRemaining} key${inv.keysRemaining !== 1 ? 's' : ''} left`;
    return `${inv.guestsInside} guests inside · ${keysText}`;
  }, [inventory]);

  const isOwned = useCallback((roomId: string) => {
    return ownedRef.current.includes(roomId);
  }, []);

  return (
    <InventoryContext.Provider value={{ inventory, purchaseRoom, getTicker, isOwned }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider');
  return ctx;
}
