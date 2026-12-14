import { StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n';
import { font, space, toxicityColors } from '@/theme';

export type Toxicity = keyof typeof toxicityColors;

// Colour plus text: colour alone is not enough (colour-blind users, sunlight glare).
export function ToxicityBadge({ level }: { level: Toxicity }) {
  const t = useT();
  const c = toxicityColors[level];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <View style={[styles.triangle, { borderBottomColor: c.fg }]} />
      <Text style={[styles.label, { color: c.fg }]}>{t(`toxicity.${level}`)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: 6,
  },
  triangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  label: { ...font.small, fontWeight: '700' },
});
