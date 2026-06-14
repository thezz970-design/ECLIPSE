import type { GuestState, RoomInventory, SecretsStore } from '@/types';
import { ROOMS } from '@/types';

const GUEST_KEY = 'hotel_eclipse_guest';
const INVENTORY_KEY = 'hotel_eclipse_inventory';
const SECRETS_KEY = 'hotel_eclipse_secrets';
const SEED_KEY = 'eclipse_seed';

export function getGuest(): GuestState | null {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GuestState;
  } catch {
    return null;
  }
}

export function setGuest(guest: GuestState): void {
  localStorage.setItem(GUEST_KEY, JSON.stringify(guest));
}

export function clearGuest(): void {
  localStorage.removeItem(GUEST_KEY);
}

export function getInventory(): RoomInventory | null {
  try {
    const raw = sessionStorage.getItem(INVENTORY_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RoomInventory;
  } catch {
    return null;
  }
}

export function setInventory(inv: RoomInventory): void {
  sessionStorage.setItem(INVENTORY_KEY, JSON.stringify(inv));
}

export function generateInventory(): RoomInventory {
  const inv: RoomInventory = {};
  ROOMS.forEach(room => {
    inv[room.id] = {
      keysRemaining: room.id === '000' ? 999 : Math.floor(Math.random() * 8) + 1,
      guestsInside: Math.floor(Math.random() * 15) + 2,
      lastUpdated: new Date().toISOString(),
    };
  });
  return inv;
}

export function getSecrets(): SecretsStore {
  try {
    const raw = localStorage.getItem(SECRETS_KEY);
    if (!raw) return { progress: {}, eclipseLegend: false };
    return JSON.parse(raw) as SecretsStore;
  } catch {
    return { progress: {}, eclipseLegend: false };
  }
}

export function setSecrets(store: SecretsStore): void {
  localStorage.setItem(SECRETS_KEY, JSON.stringify(store));
}

export function addSecret(roomId: string, secretIndex: number): boolean {
  const store = getSecrets();
  if (!store.progress[roomId]) {
    store.progress[roomId] = { found: [], total: 3 };
  }
  if (!store.progress[roomId].found.includes(secretIndex)) {
    store.progress[roomId].found.push(secretIndex);
    setSecrets(store);
    return true;
  }
  return false;
}

export function getSessionSeed(): number {
  let seed = sessionStorage.getItem(SEED_KEY);
  if (!seed) {
    seed = String(Math.floor(Math.random() * 10000) + 1);
    sessionStorage.setItem(SEED_KEY, seed);
  }
  return parseInt(seed, 10);
}

export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
