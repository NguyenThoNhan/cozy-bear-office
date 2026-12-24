export interface DeskConfig {
  id: 'boss' | 'seo' | 'content' | 'it';
  label: string;
  position: [number, number, number];
  rotationY: number;
  chairColor: string;
  accentColor: string;
}

export const OFFICE_BOUNDS = {
  width: 12,
  depth: 12,
};

export const DESK_LAYOUTS: DeskConfig[] = [
  {
    id: 'boss',
    label: 'Boss Bear',
    position: [-2.8, 0, -2.8],
    rotationY: 0,
    chairColor: '#FFD6E0', // Hồng pastel
    accentColor: '#F7B2C4',
  },
  {
    id: 'seo',
    label: 'SEO Bear',
    position: [2.2, 0, -2.8],
    rotationY: 0,
    chairColor: '#C7F0DB', // Xanh bạc hà
    accentColor: '#9EDAC0',
  },
  {
    id: 'content',
    label: 'Content Bear',
    position: [-2.8, 0, 1.8],
    rotationY: 0,
    chairColor: '#FFF0B8', // Vàng bơ
    accentColor: '#F3D98B',
  },
  {
    id: 'it',
    label: 'IT Bear',
    position: [2.2, 0, 1.8],
    rotationY: 0,
    chairColor: '#E2D9F3', // Tím oải hương
    accentColor: '#C5B4E3',
  },
];

export const FURNITURE_POSITIONS = {
  sofa: [4.2, 0, 3.8] as [number, number, number],
  coffeeBar: [-4.6, 0, 4.4] as [number, number, number],
  plants: [
    [-5.2, 0, -5.2],
    [5.2, 0, -5.2],
    [5.2, 0, 0.2],
    [-5.2, 0, 0.2],
  ] as [number, number, number][],
};