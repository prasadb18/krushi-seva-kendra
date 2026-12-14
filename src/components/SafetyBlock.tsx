import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, font, radius, space, toxicityColors } from '@/theme';
import { ToxicityBadge, type Toxicity } from './ToxicityBadge';

type Props = {
  toxicity: Toxicity;
  dose: string; // copied verbatim from the pack label
  waitingDays: number; // pre-harvest interval from the pack label
};

// Required on every pesticide product screen. Values come from the owner-checked label data.
export function SafetyBlock({ toxicity, dose, waitingDays }: Props) {
  const t = useT();
  return (
    <View style={[styles.box, { borderColor: toxicityColors[toxicity].bg }]}>
      <View style={styles.header}>
        <Ionicons name="warning" size={24} color={colors.danger} />
        <Text style={font.title}>{t('safety.title')}</Text>
      </View>
      <ToxicityBadge level={toxicity} />
      <Text style={styles.text}>
        <Text style={{ fontWeight: '700' }}>{t('safety.dose')}: </Text>
        {dose}
      </Text>
      <Text style={[styles.text, { fontWeight: '700', color: colors.danger }]}>
        {t('safety.waiting', { days: waitingDays })}
      </Text>
      <Text style={styles.text}>• {t('safety.ppe')}</Text>
      <Text style={styles.text}>• {t('safety.children')}</Text>
      <Text style={styles.text}>• {t('safety.label')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 2,
    borderRadius: radius,
    padding: space.lg,
    gap: space.sm,
    backgroundColor: colors.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  text: { ...font.body, color: colors.text },
});
