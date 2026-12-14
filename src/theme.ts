// Design tokens. Replace values here when the design-system theme file lands in design/.
export const colors = {
  primary: '#1B5E20',
  primaryLight: '#E8F5E9',
  accent: '#F9A825',
  bg: '#FAFAF5',
  surface: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#5F6368',
  border: '#DADCE0',
  danger: '#C62828',
  onPrimary: '#FFFFFF',
};

// Indian pesticide label triangle colours (Insecticides Rules, 1971).
export const toxicityColors = {
  red: { bg: '#D32F2F', fg: '#FFFFFF' },
  yellow: { bg: '#FBC02D', fg: '#1A1A1A' },
  blue: { bg: '#1565C0', fg: '#FFFFFF' },
  green: { bg: '#2E7D32', fg: '#FFFFFF' },
} as const;

// Devanagari needs taller line height than Latin.
export const font = {
  small: { fontSize: 14, lineHeight: 22 },
  body: { fontSize: 16, lineHeight: 26 },
  title: { fontSize: 20, lineHeight: 30, fontWeight: '700' as const },
  heading: { fontSize: 24, lineHeight: 36, fontWeight: '700' as const },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = 12;
export const TAP = 48; // minimum tap target
