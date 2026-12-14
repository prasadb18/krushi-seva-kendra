import Svg, { Path } from 'react-native-svg';

// Single-path stroke icons from design/DesignSystem.dc.html (24x24 grid, 2 px rounded stroke).
// Generated from the design file; add new ones the same way.
const paths = {
  seeds: 'M12 21v-8M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z',
  fertilizers: 'M7 7h10l2 4v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8zM8 7 9 3h6l1 4M9 15h6',
  insecticides: 'M8 10a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0zM12 10v8M8 13H4M20 13h-4M8 17l-3 2M16 17l3 2M8 10 5 8M16 10l3-2M10 6 8.5 3.5M14 6l1.5-2.5',
  fungicides: 'M4 12a8 8 0 0 1 16 0zM10 12v6a2 2 0 0 0 4 0v-6M9 8.5h.01M14.5 7.5h.01',
  herbicides: 'M12 21v-7M12 14c-3 0-5-2-5-5 3 0 5 2 5 5zM12 16c3 0 5-2 5-5-3 0-5 2-5 5zM4 4l16 16',
  growth: 'M7 21v-6M7 15c0-3 2-5 5-5 0 3-2 5-5 5zM17 21V5M13.5 8.5 17 5l3.5 3.5',
  pumps: 'M9 3h6v13H9zM9 7h6M9 12h6M12 16v5M6 21h12',
  sprayers: 'M5 6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM14 11h3l3-6M8 4V2.5h3V4M8 10h3',
  batteries: 'M3 8h18v12H3zM7 8V5.5h2V8M15 8V5.5h2V8M6.5 14h3M14.5 14h3M16 12.5v3',
  irrigation: 'M3 6h18M8 6v3M16 6v3M8 12.5s-2 2.4-2 3.9a2 2 0 0 0 4 0c0-1.5-2-3.9-2-3.9zM16 12.5s-2 2.4-2 3.9a2 2 0 0 0 4 0c0-1.5-2-3.9-2-3.9z',
  tools: 'M12 3v10M10 3h4M8 13h8v3a4 4 0 0 1-8 0z',
  all: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  cotton: 'M9 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0M13 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 16v5',
  soybean: 'M5 19C5 11 10 5 19 5c0 9-5 14-14 14zM8.5 14.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M12.5 10.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
  onion: 'M12 3c0 3 6 5.5 6 11a6 6 0 0 1-12 0c0-5.5 6-8 6-11zM12 20v2M9.5 20.5 8.5 22M14.5 20.5l1 1.5M12 9c-1.5 2-2 4-2 6',
  sugarcane: 'M9 3v18M15 3v18M9 8h6M9 14h6M15 6l4-2M9 11 5 9M15 17l3 1',
  tomato: 'M12 7a7 7 0 1 1 0 14a7 7 0 0 1 0-14zM12 7V4M8.5 6.5 12 8l3.5-1.5',
  wheat: 'M12 22V8M12 8c-2-1-3-3-3-5 2 1 3 3 3 5zM12 8c2-1 3-3 3-5-2 1-3 3-3 5zM12 13c-2-1-3.5-2.5-3.5-4.5 2 .5 3.5 2.5 3.5 4.5zM12 13c2-1 3.5-2.5 3.5-4.5-2 .5-3.5 2.5-3.5 4.5zM12 18c-2-1-3.5-2.5-3.5-4.5 2 .5 3.5 2.5 3.5 4.5zM12 18c2-1 3.5-2.5 3.5-4.5-2 .5-3.5 2.5-3.5 4.5z',
  gram: 'M12 5a7 7 0 1 1 0 14a7 7 0 0 1 0-14zM12 5c-1.5 2-1.5 4 .5 5.5M9 13.5c1 1.5 3 2 5 1',
  tur: 'M3 17c4-1 6-5 10-7s6-3 8-3c-1 4-4 9-9 10.5S5 18.5 3 17zM9 14h.01M12.5 11.5h.01M16 9.5h.01',
  gloves: 'M8 21v-9M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7H9M8 12l-2-2.5a1.5 1.5 0 0 0-2.3 1.9L8 17',
  mask: 'M4 9c3-1 5-2 8-2s5 1 8 2v4c0 3-4 6-8 6s-8-3-8-6zM2 9h2M20 9h2M8 12h8M9 15h6',
  goggles: 'M3 9h18v5a2 2 0 0 1-2 2h-4l-2-2h-2l-2 2H5a2 2 0 0 1-2-2zM3 11H1M23 11h-2',
  clothing: 'M8 3h8l-1 4 4 2v12H5V9l4-2zM9 7h6',
  boots: 'M7 3h5v10l6 2.5a2 2 0 0 1 1.5 2V21H6V3',
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  cropDoctor: 'M4 20c0-9 6-15 16-16 0 10-6 16-16 16zM4 20l6-6M13 8v5M10.5 10.5h5',
  cart: 'M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2M9 21a1 1 0 1 0 0-2a1 1 0 0 0 0 2zM18 21a1 1 0 1 0 0-2a1 1 0 0 0 0 2z',
  khata: 'M5 4a1 1 0 0 1 1-1h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM5 17a2 2 0 0 1 2-2h12M9 7h6M9 10h4',
  search: 'M11 4a7 7 0 1 1 0 14a7 7 0 0 1 0-14zM20 20l-4-4',
  voice: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  call: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  whatsapp: 'M4.5 19.5l1.2-3.6A8 8 0 1 1 8.3 18.4zM9 11.5h.01M12 11.5h.01M15 11.5h.01',
  alerts: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
  location: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7.5a2 2 0 1 0 0 4a2 2 0 0 0 0-4z',
  reorder: 'M4 12a8 8 0 0 1 14-5.3M20 3v4h-4M20 12a8 8 0 0 1-14 5.3M4 21v-4h4',
  share: 'M6 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM18 3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM18 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5zM8.2 10.9l7.6-4.3M8.2 13.1l7.6 4.3',
  sunny: 'M12 8a4 4 0 1 1 0 8a4 4 0 0 1 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7',
  humidity: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  caution: 'M12 4 3 20h18zM12 10v4M12 17h.01',
  wait: 'M12 3a9 9 0 1 1 0 18a9 9 0 0 1 0-18zM12 7v5l3 2',
  label: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
  offer: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  back: 'M15 6l-6 6 6 6',
  chevronDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6 6 18',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', // not in the design set yet
};

export type IconName = keyof typeof paths;
export const isIconName = (s: string | null | undefined): s is IconName => !!s && s in paths;

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number };

export function Icon({ name, size = 24, color = 'currentColor', strokeWidth = 2 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path d={paths[name]} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
