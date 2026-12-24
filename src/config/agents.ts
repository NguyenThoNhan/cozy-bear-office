export type AgentId = 'boss' | 'seo' | 'content' | 'it';

export type AgentActivity = 'working' | 'walking' | 'coffee' | 'sleeping';

export interface AgentProfile {
  id: AgentId;
  name: string;
  role: string;
  furColor: string;
  snoutColor: string;
  shirtColor: string;
  deskSeat: [number, number]; // [x, z] tại ghế làm việc
  deskFacingY: number;        // Hướng quay mặt vào laptop
}

export const AGENT_PROFILES: Record<AgentId, AgentProfile> = {
  boss: {
    id: 'boss',
    name: 'Boss Bear',
    role: 'Manager',
    furColor: '#8D6E63',
    snoutColor: '#EFEBE9',
    shirtColor: '#FFD6E0',
    deskSeat: [-2.8, -1.88],
    deskFacingY: Math.PI,
  },
  seo: {
    id: 'seo',
    name: 'SEO Bear',
    role: 'Growth & SEO',
    furColor: '#A1887F',
    snoutColor: '#FFF3E0',
    shirtColor: '#C7F0DB',
    deskSeat: [2.2, -1.88],
    deskFacingY: Math.PI,
  },
  content: {
    id: 'content',
    name: 'Content Bear',
    role: 'Copywriter',
    furColor: '#BCAAA4',
    snoutColor: '#FFF8F0',
    shirtColor: '#FFF0B8',
    deskSeat: [-2.8, 2.72],
    deskFacingY: Math.PI,
  },
  it: {
    id: 'it',
    name: 'IT Bear',
    role: 'Developer',
    furColor: '#6D4C41',
    snoutColor: '#EFEBE9',
    shirtColor: '#E2D9F3',
    deskSeat: [2.2, 2.72],
    deskFacingY: Math.PI,
  },
};

export const AGENT_LIST: AgentProfile[] = Object.values(AGENT_PROFILES);

// Điểm tương tác chung trong văn phòng
export const SHARED_SPOTS = {
  coffeeQueue: [-4.2, 3.6] as [number, number],
  sofaNap: [3.6, 3.3] as [number, number],
};