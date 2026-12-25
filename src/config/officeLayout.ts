export interface DeskConfig {
  id: 'boss' | 'seo' | 'content' | 'it' | 'reception';
  label: string;
  position: [number, number, number];
  rotationY: number;
  chairColor: string;
  accentColor: string;
  isBoss?: boolean;
}

export const OFFICE_BOUNDS = {
  width: 18,
  depth: 16,
};

export const DESK_LAYOUTS: DeskConfig[] = [
  {
    id: 'boss',
    label: 'Boss Bear',
    position: [-5.4, 0, -4.4],
    rotationY: 0,
    chairColor: '#FFD6E0',
    accentColor: '#F5ACC0',
    isBoss: true,
  },
  {
    id: 'seo',
    label: 'SEO Bear',
    position: [0.2, 0, 1.6],
    rotationY: 0,
    chairColor: '#C7F0DB',
    accentColor: '#95D5B6',
  },
  {
    id: 'content',
    label: 'Content Bear',
    position: [-4.4, 0, 4.6],
    rotationY: 0,
    chairColor: '#FFF0B8',
    accentColor: '#F1D27A',
  },
  {
    id: 'it',
    label: 'IT Bear',
    position: [5.2, 0, 2.4],
    rotationY: 0,
    chairColor: '#E2D9F3',
    accentColor: '#C5B4E3',
  },
  {
    id: 'reception',
    label: 'Lễ tân Bear',
    position: [7.1, 0, 5.1],
    rotationY: Math.PI,
    chairColor: '#FFDDBA',
    accentColor: '#F29A75',
  },
];

export const FURNITURE_POSITIONS = {
  bookshelf: [-8.35, 0, -4.5] as [number, number, number],
  whiteboard: [0.0, 2.25, -7.82] as [number, number, number],
  meetingTable: [0.0, 0, -4.4] as [number, number, number],
  sofa: [5.5, 0, -5.6] as [number, number, number],
  loungeTable: [5.5, 0, -3.2] as [number, number, number],
  napMatLeft: [3.8, 0, -3.15] as [number, number, number],
  napMatRight: [7.15, 0, -3.15] as [number, number, number],
  floorLamp: [7.6, 0, -5.8] as [number, number, number],
  coffeeBar: [-8.1, 0, 1.5] as [number, number, number],
  plants: [
    [-7.9, 0, -7.0],
    [7.9, 0, -7.0],
    [-7.9, 0, 6.6],
    [7.9, 0, 6.4],
  ] as [number, number, number][],
};
