export type ThemeKey = 'bg' | 'ball' | 'seam' | 'ink' | 'accent' | 'card';

export type ThemeVars = Record<ThemeKey, string>;

export interface Colourway {
  num: string;
  colourway: string;
  model: string;
  isNew: boolean;
  src: string;
  bbox: [number, number, number, number];
  filter: string;
  theme: ThemeVars;
}

export const THEME_KEYS: ThemeKey[] = ['bg', 'ball', 'seam', 'ink', 'accent', 'card'];

export const START_INDEX = 5; // #06 Court Red (Cosmic Unity)

export const COLOURWAYS: Colourway[] = [
  {
    num: '01',
    colourway: 'Glacier',
    model: 'Cosmic Frost',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(205deg) saturate(.4) brightness(2)',
    theme: {
      bg: '#E8EEF5',
      ball: '#33496B',
      seam: '#A9C3E6',
      ink: '#16213A',
      accent: '#3F86AC',
      card: '#FFFFFF',
    },
  },
  {
    num: '02',
    colourway: 'Aqua',
    model: 'Cosmic Wave',
    isNew: true,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(190deg) saturate(.6) brightness(1.8)',
    theme: {
      bg: '#E6F4F6',
      ball: '#0F4F5C',
      seam: '#6FE0DE',
      ink: '#0C2A33',
      accent: '#17838F',
      card: '#FFFFFF',
    },
  },
  {
    num: '03',
    colourway: 'Olive',
    model: 'Cosmic Moss',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(80deg) saturate(.6) brightness(2)',
    theme: {
      bg: '#F1F0E2',
      ball: '#4A4F1C',
      seam: '#D9D08A',
      ink: '#26280C',
      accent: '#6F7C28',
      card: '#FFFFFF',
    },
  },
  {
    num: '04',
    colourway: 'Volt',
    model: 'Cosmic Volt',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(80deg) saturate(.8) brightness(2.6)',
    theme: {
      bg: '#1C1E1B',
      ball: '#3B402F',
      seam: '#C8F04A',
      ink: '#F1F0E6',
      accent: '#C8F04A',
      card: '#2C2F29',
    },
  },
  {
    num: '05',
    colourway: 'Sandstone',
    model: 'Cosmic Dune',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(50deg) saturate(.4) brightness(2)',
    theme: {
      bg: '#F5ECE2',
      ball: '#7A4A2A',
      seam: '#E8BE8C',
      ink: '#33200F',
      accent: '#A8683C',
      card: '#FFFFFF',
    },
  },
  {
    num: '06',
    colourway: 'Court Red',
    model: 'Cosmic Unity',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'none',
    theme: {
      bg: '#EDEBE8',
      ball: '#D9682B',
      seam: '#1A1210',
      ink: '#1A1210',
      accent: '#C8101E',
      card: '#FFFFFF',
    },
  },
  {
    num: '07',
    colourway: 'Navy',
    model: 'Cosmic Dusk',
    isNew: true,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(245deg) saturate(.6) brightness(.8)',
    theme: {
      bg: '#141A33',
      ball: '#2C3A6E',
      seam: '#F4C430',
      ink: '#F4EFE2',
      accent: '#F4C430',
      card: '#222B4D',
    },
  },
  {
    num: '08',
    colourway: 'Rose',
    model: 'Cosmic Bloom',
    isNew: true,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(350deg) saturate(.4) brightness(2.3)',
    theme: {
      bg: '#FBEDF1',
      ball: '#8C3A55',
      seam: '#F7A9BE',
      ink: '#3A1020',
      accent: '#C94870',
      card: '#FFFFFF',
    },
  },
  {
    num: '09',
    colourway: 'Burgundy',
    model: 'Cosmic Ruby',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(350deg) saturate(.6) brightness(.8)',
    theme: {
      bg: '#F3E9EA',
      ball: '#2B0A12',
      seam: '#D9707F',
      ink: '#2B0A12',
      accent: '#8E2A40',
      card: '#FFFFFF',
    },
  },
  {
    num: '10',
    colourway: 'Lavender',
    model: 'Cosmic Haze',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(270deg) saturate(.4) brightness(2)',
    theme: {
      bg: '#F0ECFA',
      ball: '#3F2F78',
      seam: '#C9B8F2',
      ink: '#211844',
      accent: '#6B4FCB',
      card: '#FFFFFF',
    },
  },
  {
    num: '11',
    colourway: 'Coral',
    model: 'Cosmic Flare',
    isNew: false,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'hue-rotate(10deg) saturate(.6) brightness(2.3)',
    theme: {
      bg: '#FCEBE7',
      ball: '#2E2326',
      seam: '#FF9C88',
      ink: '#34100C',
      accent: '#D2432F',
      card: '#FFFFFF',
    },
  },
  {
    num: '12',
    colourway: 'Mono',
    model: 'Cosmic Void',
    isNew: true,
    src: '/shoe.png',
    bbox: [0, 0, 1, 1],
    filter: 'grayscale(1) brightness(1.7)',
    theme: {
      bg: '#ECECEC',
      ball: '#1B1B1B',
      seam: '#E6E6E6',
      ink: '#141414',
      accent: '#555555',
      card: '#FFFFFF',
    },
  },
];

export interface SizeRow {
  us: string;
  uk: string;
  eu: string;
  cm: string;
}

export const SIZE_CHART: SizeRow[] = [
  { us: '7', uk: '6', eu: '40', cm: '25.0' },
  { us: '7.5', uk: '6.5', eu: '40.5', cm: '25.5' },
  { us: '8', uk: '7', eu: '41', cm: '26.0' },
  { us: '8.5', uk: '7.5', eu: '42', cm: '26.5' },
  { us: '9', uk: '8', eu: '42.5', cm: '27.0' },
  { us: '9.5', uk: '8.5', eu: '43', cm: '27.5' },
  { us: '10', uk: '9', eu: '44', cm: '28.0' },
  { us: '10.5', uk: '9.5', eu: '44.5', cm: '28.5' },
  { us: '11', uk: '10', eu: '45', cm: '29.0' },
  { us: '12', uk: '11', eu: '46', cm: '30.0' },
  { us: '13', uk: '12', eu: '47.5', cm: '31.0' },
];
