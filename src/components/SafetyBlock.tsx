import { StyleSheet, Text, View } from 'react-native';
import { useT, type TKey } from '@/i18n';
import { colors, radius, space, TAP, type, weight } from '@/theme';
import { Icon, type IconName } from './Icon';
import { ToxicityBadge, type Toxicity } from './ToxicityBadge';

const PPE: { icon: IconName; key: TKey }[] = [
  { icon: 'gloves', key: 'ppe.gloves' },
  { icon: 'mask', key: 'ppe.mask' },
  { icon: 'goggles', key: 'ppe.goggles' },
  { icon: 'clothing', key: 'ppe.clothing' },
  { icon: 'boots', key: 'ppe.boots' },
];

type Props = {
  toxicity: Toxicity;
  waitingDays: number; // pre-harvest interval from the pack label
};

// Required on every pesticide's product screen (design: DesignSystem §07, ProductDetail "सुरक्षा").
export function SafetyBlock({ toxicity, waitingDays }: Props) {
  const t = useT();
  return (
    <View style={styles.block}>
      <ToxicityBadge level={toxicity} />

      <View style={styles.card}>
        <Label title={t('safety.wear')} sub={t.en('safety.wear')} />
        <View style={styles.ppeRow}>
          {PPE.map((p) => (
            <View key={p.key} style={styles.ppe}>
              <View style={styles.ppeIcon}>
                <Icon name={p.icon} size={26} color={colors.secondaryDark} strokeWidth={1.8} />
              </View>
              <Text style={styles.ppeText}>{t(p.key)}</Text>
              {t.en(p.key) && <Text style={type.captionEn}>{t.en(p.key)}</Text>}
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.row, { backgroundColor: colors.warningTint }]}>
        <View style={[styles.rowIcon, { backgroundColor: colors.warning }]}>
          <Icon name="wait" color={colors.onPrimary} />
        </View>
        <Label
          title={t('safety.waiting', { days: waitingDays })}
          sub={t.en('safety.waiting', { days: waitingDays })}
          color={colors.warningText}
        />
      </View>

      <View accessibilityRole="alert" style={[styles.row, { backgroundColor: colors.danger }]}>
        <View style={[styles.rowIcon, { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
          <Icon name="label" color={colors.onPrimary} />
        </View>
        <Label title={t('safety.readLabel')} sub={t.en('safety.readLabel')} color={colors.onPrimary} big />
      </View>
    </View>
  );
}

function Label({ title, sub, color = colors.text, big }: { title: string; sub: string | null; color?: string; big?: boolean }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[big ? styles.bigTitle : type.labelL, { color }]}>{title}</Text>
      {sub && <Text style={[styles.sub, { color: color === colors.text ? colors.textMuted : color }]}>{sub}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space.md },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 14,
    gap: space.md,
  },
  ppeRow: { flexDirection: 'row', gap: space.xs },
  ppe: { flex: 1, alignItems: 'center', gap: space.xs },
  ppeIcon: {
    width: TAP,
    height: TAP,
    borderRadius: TAP / 2,
    backgroundColor: colors.secondaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ppeText: { ...weight(600), fontSize: 14, lineHeight: 17, color: colors.text, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderRadius: radius.card, padding: 14 },
  rowIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  bigTitle: { ...weight(800), fontSize: 18, lineHeight: 22 },
  sub: { ...weight(500), fontSize: 13, lineHeight: 16 },
});
