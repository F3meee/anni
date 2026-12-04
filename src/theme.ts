export const colors = {
  bg: '#000000',
  text: '#FFFFFF',
  textSoft: 'rgba(255,255,255,0.70)',
  textFaint: 'rgba(255,255,255,0.42)',
  lime: '#E4FF3A',
  limeInk: '#1B2000',
  future: '#B79BFF',
  danger: '#FF6B7D',
  hairline: 'rgba(255,255,255,0.22)',
};

/** Ogni anno ha il suo colore: la timeline diventa un arcobaleno di card luminose. */
export type Palette = { vivid: string; deep: string; glow: string };
const PAST: Palette[] = [
  { vivid: '#3D6BFF', deep: '#060F3D', glow: '#86A6FF' }, // blu
  { vivid: '#D9439A', deep: '#2A0620', glow: '#FF8BCF' }, // magenta
  { vivid: '#8B5CF6', deep: '#14093A', glow: '#BEA3FF' }, // viola
  { vivid: '#FF6A3D', deep: '#3A0D04', glow: '#FFA27F' }, // arancio
  { vivid: '#2FA67A', deep: '#04241A', glow: '#86E8BE' }, // verde
  { vivid: '#1EA4D9', deep: '#031F2E', glow: '#8BD9FF' }, // azzurro
];
const FUTURE: Palette[] = [
  { vivid: '#6F5BFF', deep: '#0C0838', glow: '#B3A8FF' },
  { vivid: '#3D6BFF', deep: '#050C33', glow: '#9DB6FF' },
];

export function paletteFor(year: number, future: boolean): Palette {
  const list = future ? FUTURE : PAST;
  return list[((year % list.length) + list.length) % list.length];
}

export const POSTIT_COLORS = ['#FFE27A', '#FFB3C7', '#A8EBC9', '#A9D4FF', '#D6C2FF'] as const;
export type PostItColor = (typeof POSTIT_COLORS)[number];

export const radius = { s: 14, m: 22, l: 30, card: 46 };
