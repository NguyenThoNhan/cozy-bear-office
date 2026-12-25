export type AgentId = 'boss' | 'seo' | 'content' | 'it' | 'reception';

export type AgentActivity =
  | 'working'
  | 'walking'
  | 'coffee'
  | 'sleeping'
  | 'briefing'
  | 'overtime';

export type BearAccessory =
  | 'crown'
  | 'glasses'
  | 'beret'
  | 'headphones'
  | 'clipboard';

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
    deskSeat: [-5.4, -5.35],
    deskFacingY: 0,
    sleepSpot: [4.85, -5.2],
    sleepFacingY: 0.15,
    coffeeSpot: [-6.6, 0.7],
    coffeeFacingY: -Math.PI / 2,
    bossVisitSpot: [-5.4, -5.35],
    bossVisitFacingY: 0,
    meetingSpot: [0.0, -6.2],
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
    deskSeat: [0.2, 0.65],
    deskFacingY: 0,
    sleepSpot: [6.15, -5.2],
    sleepFacingY: -0.15,
    coffeeSpot: [-6.6, 1.55],
    coffeeFacingY: -Math.PI / 2,
    bossVisitSpot: [-1.7, 0.7],
    bossVisitFacingY: Math.PI / 2,
    meetingSpot: [1.8, -4.4],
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
    deskSeat: [-4.4, 3.65],
    deskFacingY: 0,
    sleepSpot: [3.8, -3.15],
    sleepFacingY: 0.25,
    coffeeSpot: [-6.6, 2.4],
    coffeeFacingY: -Math.PI / 2,
    bossVisitSpot: [-2.5, 3.7],
    bossVisitFacingY: -Math.PI / 2,
    meetingSpot: [-1.8, -4.4],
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
    deskSeat: [5.2, 1.45],
    deskFacingY: 0,
    sleepSpot: [7.15, -3.15],
    sleepFacingY: -0.25,
    coffeeSpot: [-5.8, 1.55],
    coffeeFacingY: -Math.PI / 2,
    bossVisitSpot: [3.3, 1.5],
    bossVisitFacingY: Math.PI / 2,
    meetingSpot: [0.0, -2.5],
    meetingFacingY: Math.PI,
  },
  reception: {
    id: 'reception',
    name: 'Lễ tân Bear',
    role: 'Tiếp tân & Điều phối',
    furColor: '#D8B79C',
    snoutColor: '#FFF8F0',
    innerEarColor: '#F7BFD0',
    blushColor: '#FFADC2',
    shirtColor: '#FFDDBA',
    accentColor: '#F29A75',
    accessory: 'clipboard',
    deskSeat: [7.1, 5.1],
    deskFacingY: Math.PI,
    sleepSpot: [7.15, -5.2],
    sleepFacingY: -0.25,
    coffeeSpot: [-5.8, 2.4],
    coffeeFacingY: -Math.PI / 2,
    bossVisitSpot: [5.5, 3.8],
    bossVisitFacingY: -Math.PI / 2,
    meetingSpot: [2.0, -4.4],
    meetingFacingY: -Math.PI / 2,
  },
};

export const AGENT_LIST: AgentProfile[] = Object.values(AGENT_PROFILES);

export const SHARED_SPOTS = {
  coffeeQueue: [-6.6, 1.5] as [number, number],
  coffeeFacingY: -Math.PI / 2,
  sofaNap: [5.5, -5.2] as [number, number],
  sofaFacingY: 0,
  whiteboardBriefing: [0.0, -6.2] as [number, number],
};
