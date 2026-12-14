import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useT } from '@/i18n';
import { colors, toxicityColors, weight } from '@/theme';

export type Toxicity = keyof typeof toxicityColors;

// The Indian label mark: an inverted triangle of the toxicity colour inside a diamond.
export function ToxDiamond({ level, size = 16 }: { level: Toxicity; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path d="M8 1 15 8 8 15 1 8z" fill="#FFFFFF" />
      <Path d="M1 8h14l-7 7z" fill={toxicityColors[level]} />
      <Path d="M8 1 15 8 8 15 1 8z" fill="none" stroke={colors.text} strokeWidth={1} />
    </Svg>
  );
}

// Full badge: "पिवळा · अति विषारी". compact: colour name only, for the corner of a product image
// (the screen reader still hears the level).
export function ToxicityBadge({ level, compact }: { level: Toxicity; compact?: boolean }) {
  const t = useT();
  const full = `${t(`toxColor.${level}`)} · ${t(`toxicity.${level}`)}`;
  return (
    <View
      accessible
      accessibilityLabel={full}
      style={[styles.badge, compact ? styles.compact : styles.full]}
    >
      <ToxDiamond level={level} size={compact ? 16 : 20} />
      <Text style={[styles.text, compact && styles.compactText]}>{compact ? t(`toxColor.${level}`) : full}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
  },
  full: { height: 32, gap: 6, paddingLeft: 6, paddingRight: 12, borderRadius: 16, borderColor: colors.borderStrong },
  compact: { height: 24, gap: 4, paddingLeft: 4, paddingRight: 8, borderRadius: 12, borderColor: colors.border },
  text: { ...weight(700), fontSize: 14, lineHeight: 18, color: colors.text },
  compactText: { fontSize: 12, lineHeight: 14 },
});
