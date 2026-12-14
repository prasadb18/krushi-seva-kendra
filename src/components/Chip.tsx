import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, space, TAP, type } from '@/theme';
import { Icon } from './Icon';

type Props = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  dropdown?: boolean; // filter chip that opens a picker (chevron)
};

// Filter chip: selected = filled Leaf, default = outlined.
// ponytail: the design's × on a selected filter chip comes with the Category screen's filters.
export function Chip({ label, selected, onPress, dropdown }: Props) {
  const trailing = dropdown ? 'chevronDown' : null;
  const fg = selected ? colors.onPrimary : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected ? styles.selected : styles.default, !trailing && { paddingRight: space.lg }]}
    >
      <Text style={[type.label, { color: fg }]}>{label}</Text>
      {trailing && <Icon name={trailing} size={18} color={fg} strokeWidth={2.2} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: TAP,
    paddingLeft: space.lg,
    paddingRight: space.md,
    borderRadius: TAP / 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selected: { backgroundColor: colors.primary },
  default: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.borderStrong },
});
