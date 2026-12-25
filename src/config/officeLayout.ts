export type CameraZoneId =
  | 'overview'
  | 'boss'
  | 'meeting'
  | 'sleep'
  | 'cafe'
  | 'garden';

export interface CameraZone {
  id: CameraZoneId;
  label: string;
  emoji: string;
  target: [number, number, number];
  zoom: number;
}

export interface DeskConfig {
  id: 'boss' | 'seo' | 'content' | 'it';
  label: string;
  position: [number, number, number];
  rotationY: number;
  chairColor: string;
  accentColor: string;
  isBoss?: boolean;
  isDualScreen?: boolean;
}

export const OFFICE_BOUNDS = {
  width: 26,
  depth: 22,
};

export const CAMERA_ZONES: CameraZone[] = [
  { id: 'overview', label: 'Toàn cảnh', emoji: '🏠', target: [0, 0.5, 0], zoom: 28 },
  { id: 'boss', label: 'Khu Boss', emoji: '👑', target: [-8.0, 0.8, -6.2], zoom: 48 },
  { id: 'meeting', label: 'Phòng họp', emoji: '📋', target: [0, 0.8, -6.2], zoom: 48 },
  { id: 'sleep', label: 'Khu ngủ', emoji: '💤', target: [8.2, 0.6, -6.6], zoom: 46 },
  { id: 'cafe', label: 'Quầy Café', emoji: '☕', target: [-10.0, 0.7, 2.2], zoom: 48 },
  { id: 'garden', label: 'Góc vườn', emoji: '🌸', target: [9.2, 0.8, 6.2], zoom: 48 },
];

export const DESK_LAYOUTS: DeskConfig[] = [
  {
    id: 'boss',
    label: 'Boss Bear',
    position: [-8.2, 0, -6.2],
    rotationY: 0,
    chairColor: '#FFD6E0',
    accentColor: '#F5ACC0',
    isBoss: true,
    isDualScreen: true,
  },
  {
    id: 'seo',
    label: 'SEO Bear',
    position: [0.0, 0, 2.0],
    rotationY: 0,
    chairColor: '#C7F0DB',
    accentColor: '#95D5B6',
  },
  {
    id: 'content',
    label: 'Content Bear',
    position: [-5.2, 0, 5.2],
    rotationY: 0,
    chairColor: '#FFF0B8',
    accentColor: '#F1D27A',
  },
  {
    id: 'it',
    label: 'IT Bear',
    position: [5.6, 0, 2.4],
    rotationY: 0,
    chairColor: '#E2D9F3',
    accentColor: '#C5B4E3',
    isDualScreen: true,
  },
];

export const FURNITURE_POSITIONS = {
  bookshelf: [-12.25, 0, -5.2] as [number, number, number],
  bossCredenza: [-8.2, 0, -10.1] as [number, number, number],
  whiteboard: [0.0, 2.45, -10.82] as [number, number, number],
  meetingTable: [0.0, 0, -6.2] as [number, number, number],
  sofa: [8.2, 0, -8.3] as [number, number, number],
  loungeTable: [8.2, 0, -5.5] as [number, number, number],
  napMatLeft: [5.8, 0, -5.4] as [number, number, number],
  napMatRight: [10.6, 0, -5.4] as [number, number, number],
  floorLamp: [11.2, 0, -8.8] as [number, number, number],
  coffeeBar: [-11.8, 0, 1.4] as [number, number, number],
  bistroTable: [-9.0, 0, 5.0] as [number, number, number],
  printerStation: [11.2, 0, -0.4] as [number, number, number],
  serverRack: [11.3, 0, 2.2] as [number, number, number],
  gardenBench: [9.6, 0, 7.6] as [number, number, number],
  blossomTree: [11.0, 0, 5.8] as [number, number, number],
  plants: [
    [-11.8, 0, -9.8],
    [11.8, 0, -9.8],
    [-11.8, 0, 9.6],
    [-3.0, 0, -9.8],
    [3.0, 0, -9.8],
    [7.2, 0, 9.4],
    [11.8, 0, 9.4],
  ] as [number, number, number][],
};
