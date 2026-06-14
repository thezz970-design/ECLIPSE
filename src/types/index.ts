export interface GuestState {
  name: string;
  trait: string;
  photoDataUrl: string;
  roomId: string | null;
  checkInDate: string;
  passportId: string;
  ownedRoomIds?: string[];
}

export interface RoomInventory {
  [roomId: string]: {
    keysRemaining: number;
    guestsInside: number;
    lastUpdated: string;
  };
}

export interface SecretProgress {
  [roomId: string]: {
    found: number[];
    total: number;
  };
}

export interface SecretsStore {
  progress: SecretProgress;
  eclipseLegend: boolean;
}

export interface RoomData {
  id: string;
  number: string;
  name: string;
  price: number;
  tagColor: string;
  description: string;
  ticker: string;
  shaderColors: [string, string];
  soundscape: string;
}

export type Trait = 'The Night Owl' | 'The High Roller' | 'The Jazz Cat' | 'The Wanderer' | 'The Dreamer';

export const TRAITS: Trait[] = [
  'The Night Owl',
  'The High Roller',
  'The Jazz Cat',
  'The Wanderer',
  'The Dreamer',
];

export const ROOMS: RoomData[] = [
  {
    id: '104',
    number: '104',
    name: 'Midnight Jazz Suite',
    price: 75,
    tagColor: '#D4849A',
    description: 'A deep purple noir environment evoking a 1970s jazz club at 3 AM. The space is intimate, smoky, and contemplative. Drifting purple haze responds to your every movement.',
    ticker: 'Saxophone echoes at 3 AM',
    shaderColors: ['#1A0A2E', '#9B6BFF'],
    soundscape: 'dark-synth',
  },
  {
    id: '077',
    number: '077',
    name: 'Ocean Twilight Casino',
    price: 100,
    tagColor: '#E8913A',
    description: 'A warm, burning coral sunset environment inspired by 1970s Las Vegas casino suites. Light bleeds through simulated wooden window blinds, reflecting off a marble floor.',
    ticker: 'Coral sunsets through Venetian blinds',
    shaderColors: ['#E8913A', '#1A1318'],
    soundscape: 'sunset-lounge',
  },
  {
    id: '303',
    number: '303',
    name: 'Velvet Smoke Lounge',
    price: 50,
    tagColor: '#9B6BFF',
    description: 'A rich, immersive environment with slowly swirling smoke in deep mauve and dusty rose tones. Embers float upward and fade, creating a meditative, sensual atmosphere.',
    ticker: 'Where the embers never die',
    shaderColors: ['#1A1318', '#D4849A'],
    soundscape: 'smoke-drift',
  },
  {
    id: '212',
    number: '212',
    name: 'Palm Garden Suite',
    price: 25,
    tagColor: '#7DD3C0',
    description: 'A lighter, airier room inspired by tropical 1970s Miami beachfront suites. Glass ceilings with rain falling above, lush greenery, and a sense of being suspended between ocean and sky.',
    ticker: 'Tropical rain on glass ceilings',
    shaderColors: ['#0D1412', '#7DD3C0'],
    soundscape: 'rain-ocean',
  },
  {
    id: '001',
    number: '001',
    name: 'The Penthouse',
    price: 100,
    tagColor: '#C9A84C',
    description: 'The ultimate room — above the neon, above it all. A vast, opulent space with a panoramic city skyline view. Golden chandeliers, marble floors, and absolute luxury.',
    ticker: 'Above the neon, above it all',
    shaderColors: ['#0D0B0E', '#C9A84C'],
    soundscape: 'penthouse',
  },
  {
    id: '418',
    number: '418',
    name: 'Neon Dream Arcade',
    price: 40,
    tagColor: '#7DD3C0',
    description: 'A beachfront arcade room frozen in time. The cabinets hum with classic synth melodies, glowing with bright cyan and hot pink neon lights that respond to your presence.',
    ticker: 'High scores and neon horizons',
    shaderColors: ['#0D0B0E', '#FF007F'],
    soundscape: 'neon-arcade',
  },
  {
    id: '101',
    number: '101',
    name: "The Writer's Sanctuary",
    price: 60,
    tagColor: '#C9A84C',
    description: 'A quiet, nostalgic study smelling of old leather, ink, and cedar. A window looks out over a rainy evening, and a vintage typewriter sits waiting on a heavy mahogany desk.',
    ticker: 'Unwritten pages in the rainy dark',
    shaderColors: ['#1F1010', '#C9A84C'],
    soundscape: 'writers-rain',
  },
  {
    id: '205',
    number: '205',
    name: 'The Whispering Archives',
    price: 30,
    tagColor: '#7DD3C0',
    description: 'A room filled with maps of Florida, news clippings, and files on the hotel check-ins. The paranoid former occupant checked in under a pseudonym and vanished, leaving codes circled in red grease pencil.',
    ticker: 'Paranoid archives from 1975',
    shaderColors: ['#0D0B0E', '#0D1412'],
    soundscape: 'smoke-drift',
  },
  {
    id: '044',
    number: '044',
    name: 'Neon Rose Cinema',
    price: 45,
    tagColor: '#D4849A',
    description: 'A screening suite with plush velvet seats. A 16mm film loop runs continuously on the screen, projected from an old machine left humming since the starlet disappeared during the 1974 eclipse.',
    ticker: 'Hum of the projector in the dark',
    shaderColors: ['#1A0A2E', '#D4849A'],
    soundscape: 'sunset-lounge',
  },
  {
    id: '110',
    number: '110',
    name: "The Alchemist's Den",
    price: 55,
    tagColor: '#E8913A',
    description: 'A laboratory suite smelling of sulfur and wet coal. Copper coils, retorts, and scroll tables line the walls. A guest supposedly synthesized a golden button here before checking out abruptly.',
    ticker: 'Alchemical formulas and copper coils',
    shaderColors: ['#1A1318', '#E8913A'],
    soundscape: 'dark-synth',
  },
  {
    id: '000',
    number: '000',
    name: 'The Midnight Void',
    price: 0,
    tagColor: '#9B6BFF',
    description: 'A secret room suspended at the threshold of time and space, unlocked only when the grandfather clock chimes midnight. Stars shift outside and a massive eclipse hangs in the sky.',
    ticker: 'At the edge of time and space',
    shaderColors: ['#030205', '#2E0854'],
    soundscape: 'void-room',
  },
];
