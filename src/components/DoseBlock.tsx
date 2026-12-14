import { StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, radius, space, type, weight } from '@/theme';

type Props = {
  perAcre: string; // all values copied from the pack label
  waterPerAcre?: string | null;
  perPump?: string | null;
  verified: boolean; // owner has checked against the label
};

// Dashed border and a SAMPLE tag until the owner verifies the values (design: DesignSystem §07).
export function DoseBlock({ perAcre, waterPerAcre, perPump, verified }: Props) {
  const t = useT();
  return (
    <View style={[styles.box, verified ? styles.verified : styles.unverified]}>
      {!verified && <SampleTag />}
      <View style={styles.cols}>
        <Cell title={t('dose.perAcre')} sub={t.en('dose.perAcre')} value={perAcre}
          note={waterPerAcre ? t('dose.inWater', { water: waterPerAcre }) : null} />
        {perPump && <Cell title={t('dose.perPump')} sub={t.en('dose.perPump')} value={perPump} />}
      </View>
      {!verified && <Text style={[type.caption, { color: colors.warningText }]}>{t('dose.unverified')}</Text>}
    </View>
  );
}

function Cell({ title, sub, value, note }: { title: string; sub: string | null; value: string; note?: string | null }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={type.label}>{title}</Text>
      {sub && <Text style={type.captionEn}>{sub}</Text>}
      <Text style={type.title2}>{value}</Text>
      {note && <Text style={type.caption}>{note}</Text>}
    </View>
  );
}

export function SampleTag() {
  const t = useT();
  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{['SAMPLE', t.lang !== 'en' && t('common.sample')].filter(Boolean).join(' · ')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: radius.card, padding: 14, gap: space.md },
  verified: { borderWidth: 1, borderColor: colors.border },
  unverified: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.warning },
  cols: { flexDirection: 'row', gap: space.lg },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.warning,
    borderRadius: radius.tag,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { ...weight(800), fontSize: 13, lineHeight: 16, letterSpacing: 0.8, color: colors.onPrimary },
});
