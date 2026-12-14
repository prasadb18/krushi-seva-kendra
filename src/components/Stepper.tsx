import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, font, radius, TAP } from '@/theme';

type Props = { value: number; onChange: (v: number) => void; min?: number; max?: number };

export function Stepper({ value, onChange, min = 0, max = 99 }: Props) {
  const t = useT();
  const btn = (icon: 'remove' | 'add', next: number, label: string) => {
    const disabled = next < min || next > max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => onChange(next)}
        style={[styles.btn, disabled && { opacity: 0.3 }]}
      >
        <Ionicons name={icon} size={24} color={colors.onPrimary} />
      </Pressable>
    );
  };
  return (
    <View style={styles.row}>
      {btn('remove', value - 1, t('common.decrease'))}
      <Text style={styles.value} accessibilityLiveRegion="polite">
        {value}
      </Text>
      {btn('add', value + 1, t('common.increase'))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  btn: {
    width: TAP,
    height: TAP,
    borderRadius: radius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { ...font.title, minWidth: TAP, textAlign: 'center' },
});
