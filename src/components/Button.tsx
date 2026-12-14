import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, MAIN_ACTION, radius, TAP, type, weight } from '@/theme';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'cta' | 'secondary';
type Props = {
  title: string;
  subtitle?: string | null; // the 12 px English line under a Marathi/Hindi label
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: IconName;
  small?: boolean; // 48 px instead of the 56 px main-action height
};

const look: Record<Variant | 'disabled', { bg: string; fg: string; sub: string; border?: string }> = {
  primary: { bg: colors.primary, fg: colors.onPrimary, sub: colors.onPrimarySub },
  cta: { bg: colors.accent, fg: colors.text, sub: colors.text },
  secondary: { bg: colors.surface, fg: colors.secondary, sub: colors.secondary, border: colors.secondary },
  disabled: { bg: colors.disabled, fg: colors.disabledText, sub: colors.disabledText },
};

export function Button({ title, subtitle, onPress, variant = 'primary', disabled, icon, small }: Props) {
  const l = look[disabled ? 'disabled' : variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { height: small ? TAP : MAIN_ACTION, backgroundColor: l.bg },
        l.border && { borderWidth: 1.5, borderColor: l.border },
        pressed && { opacity: 0.85 },
      ]}
    >
      {icon && <Icon name={icon} size={22} color={l.fg} />}
      <View>
        <Text style={[type.labelL, { color: l.fg }]}>{title}</Text>
        {subtitle && <Text style={[styles.sub, { color: l.sub }]}>{subtitle}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.button,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  sub: { ...weight(500), fontSize: 12, lineHeight: 14 },
});
