// Design tokens from design/DesignSystem.dc.html (v0.1, batch 1). Names follow the design's token names.
import type { TextStyle } from 'react-native';

export const colors = {
  primary: '#2E6B34', // Leaf 700: buttons, header, active
  primaryDark: '#1F4A24', // Leaf 900: pressed, text on tint
  primaryTint: '#E8F1E6', // Leaf 50: selected, success
  secondary: '#6B4423', // Soil 700: season banner, equipment
  secondaryDark: '#4F3219',
  secondaryTint: '#F3EBE2', // Soil 50: info tiles, safety gear
  accent: '#F2B705', // Turmeric 500: CTA, offers, mic, badge
  accentTint: '#FDF1C7', // Turmeric 50: weather, highlights
  background: '#FBF8F1', // Cream
  surface: '#FFFFFF',
  border: '#EAE3D4',
  borderStrong: '#DCD3C1',
  text: '#23201A', // Ink 900
  textMuted: '#5E574B', // Ink 600: English subtitles, meta
  onPrimary: '#FFFFFF',
  onPrimarySub: '#D8E6D5', // English line on a primary button
  warning: '#C2410C', // Orange 700: caution, SAMPLE tag
  warningTint: '#FDECE3',
  warningText: '#8A2C08',
  danger: '#B3261E', // Red 700: read the label, errors
  disabled: '#ECE6DA',
  disabledText: '#6F685C',
  neutralText: '#4A443A',
  skeleton: '#EFEAE0',
};

// Pesticide label colours. Always shown in the diamond with the written level, never colour alone.
export const toxicityColors = {
  red: '#D7261E',
  yellow: '#F6D10E',
  blue: '#1D5FB4',
  green: '#2E9E48',
} as const;

// Mukta covers Devanagari and Latin. Android ignores fontWeight for custom fonts, so each weight is its own family.
export const fontFiles = {
  400: 'Mukta_400Regular',
  500: 'Mukta_500Medium',
  600: 'Mukta_600SemiBold',
  700: 'Mukta_700Bold',
  800: 'Mukta_800ExtraBold',
} as const;

const t = (fontSize: number, lineHeight: number, weight: keyof typeof fontFiles): TextStyle => ({
  fontFamily: fontFiles[weight],
  fontSize,
  lineHeight,
  color: colors.text,
});

export const type = {
  display: t(32, 40, 700),
  price: t(32, 36, 800),
  title1: t(26, 32, 700),
  title2: t(20, 26, 700),
  labelL: t(17, 22, 700),
  body: t(16, 24, 400), // minimum body size
  label: t(16, 20, 600),
  caption: t(14, 18, 500),
  captionEn: { ...t(12, 14, 500), color: colors.textMuted },
};
export const weight = (w: keyof typeof fontFiles): TextStyle => ({ fontFamily: fontFiles[w] });

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { tag: 8, tile: 12, button: 14, card: 16, sheet: 20, pill: 28 };
export const TAP = 48; // minimum tap target
export const MAIN_ACTION = 56; // height of the main action button

export const elevation = {
  card: { shadowColor: '#3C2814', shadowOpacity: 0.06, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  raised: { shadowColor: '#3C2800', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
};
