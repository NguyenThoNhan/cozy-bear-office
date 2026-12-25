export type AgentId = 'boss' | 'seo' | 'content' | 'it';

export type AgentActivity =
  | 'working'
  | 'walking'
  | 'coffee'
  | 'sleeping'
  | 'briefing'
  | 'overtime'
  | 'garden';

export type BearAccessory = 'crown' | 'glasses' | 'beret' | 'headphones';

export interface AgentProfile {
  id: AgentId;
  name: string;
  role: string;
  furColor: string;
  snoutColor: string;
  innerEarColor: string;
  blushColor: string;
  shirtColor: string;
  accentColor: string;
  accessory: BearAccessory;
  deskSeat: [number, number];
  deskFacingY: number;
  sleepSpot: [number, number];
  sleepFacingY: number;
  coffeeSpot: [number, number];
  coffeeFacingY: number;
  gardenSpot: [number, number];
  gardenFacingY: number;
  bossVisitSpot: [number, number];
  bossVisitFacingY: number;
  meetingSpot: [number, number];
  meetingFacingY: number;
}

export const AGENT_PROFILES: Record<AgentId, AgentProfile> = {
  boss: {
    id: 'boss',
    name: 'Boss Bear',
    role: 'Quản lý',
    furColor: '#9C735B',
    snoutColor: '#FFF3E6',
    innerEarColor: '#F7B7C7',
    blushColor: '#FF9EB5',
    shirtColor: '#FFD6E0',
    accentColor: '#F6C65B',
    accessory: 'crown',
    deskSeat: [-8.2, -7.2],
    deskFacingY: 0,
    sleepSpot: [7.5, -7.85],
    sleepFacingY: 0.14,
    coffeeSpot: [-10.1, 0.2],
    coffeeFacingY: -Math.PI / 2,
    gardenSpot: [9.0, 6.8],
    gardenFacingY: 0.5,
    bossVisitSpot: [-8.2, -7.2],
    bossVisitFacingY: 0,
    meetingSpot: [0.0, -8.0],
    meetingFacingY: 0,
  },
  seo: {
    id: 'seo',
    name: 'SEO Bear',
    role: 'SEO & Tăng trưởng',
    furColor: '#B58D76',
    snoutColor: '#FFF6EB',
    innerEarColor: '#F8C4D0',
    blushColor: '#FFA6BA',
    shirtColor: '#C7F0DB',
    accentColor: '#76C7A3',
    accessory: 'glasses',
    deskSeat: [0.0, 1.0],
    deskFacingY: 0,
    sleepSpot: [8.9, -7.85],
    sleepFacingY: -0.14,
    coffeeSpot: [-10.1, 1.2],
    coffeeFacingY: -Math.PI / 2,
    gardenSpot: [10.1, 6.8],
    gardenFacingY: -0.4,
    bossVisitSpot: [-1.8, 1.0],
    bossVisitFacingY: Math.PI / 2,
    meetingSpot: [1.9, -6.2],
    meetingFacingY: -Math.PI / 2,
  },
  content: {
    id: 'content',
    name: 'Content Bear',
    role: 'Nội dung',
    furColor: '#C8A58E',
    snoutColor: '#FFF9F2',
    innerEarColor: '#FAD0DA',
    blushColor: '#FFA3B8',
    shirtColor: '#FFF0B8',
    accentColor: '#F4A6BE',
    accessory: 'beret',
    deskSeat: [-5.2, 4.2],
    deskFacingY: 0,
    sleepSpot: [5.8, -5.4],
    sleepFacingY: 0.25,
    coffeeSpot: [-10.1, 2.2],
    coffeeFacingY: -Math.PI / 2,
    gardenSpot: [8.3, 6.0],
    gardenFacingY: 0.85,
    bossVisitSpot: [-3.3, 4.2],
    bossVisitFacingY: -Math.PI / 2,
    meetingSpot: [-1.9, -6.2],
    meetingFacingY: Math.PI / 2,
  },
  it: {
    id: 'it',
    name: 'IT Bear',
    role: 'Kỹ thuật',
    furColor: '#7A5848',
    snoutColor: '#F7EAE0',
    innerEarColor: '#EEB4C3',
    blushColor: '#FF9BB3',
    shirtColor: '#E2D9F3',
    accentColor: '#A992D8',
    accessory: 'headphones',
    deskSeat: [5.6, 1.4],
    deskFacingY: 0,
    sleepSpot: [10.6, -5.4],
    sleepFacingY: -0.25,
    coffeeSpot: [-9.2, 1.5],
    coffeeFacingY: -Math.PI / 2,
    gardenSpot: [9.4, 5.4],
    gardenFacingY: -0.6,
    bossVisitSpot: [3.8, 1.4],
    bossVisitFacingY: Math.PI / 2,
    meetingSpot: [0.0, -4.3],
    meetingFacingY: Math.PI,
  },
};

export const AGENT_LIST: AgentProfile[] = Object.values(AGENT_PROFILES);

export const SHARED_SPOTS = {
  coffeeQueue: [-10.1, 1.4] as [number, number],
  coffeeFacingY: -Math.PI / 2,
  sofaNap: [8.2, -7.85] as [number, number],
  sofaFacingY: 0,
  whiteboardBriefing: [0.0, -8.0] as [number, number],
  gardenCenter: [9.4, 6.4] as [number, number],
};
