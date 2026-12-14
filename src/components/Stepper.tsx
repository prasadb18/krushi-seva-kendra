import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, MAIN_ACTION, radius, TAP, weight } from '@/theme';
import { Icon } from './Icon';

type Props = { value: number; onChange: (v: number) => void; min?: number; max?: number };

export function Stepper({ value, onChange, min = 1, max = 99 }: Props) {
  const t = useT();
  const btn = (icon: 'minus' | 'plus', next: number, label: string) => {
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
        <Icon name={icon} size={22} color={colors.text} strokeWidth={2.6} />
      </Pressable>
    );
  };
  return (
    <View style={styles.group} accessibilityLabel={t('common.quantity')}>
      {btn('minus', value - 1, t('common.decrease'))}
      <Text style={styles.value} accessibilityLiveRegion="polite">
        {value}
      </Text>
      {btn('plus', value + 1, t('common.increase'))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    height: MAIN_ACTION,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.button,
    backgroundColor: colors.surface,
  },
  btn: { width: TAP, height: 52, alignItems: 'center', justifyContent: 'center' },
  value: { ...weight(800), fontSize: 20, lineHeight: 26, minWidth: 28, textAlign: 'center', color: colors.text },
});
