import { StyleSheet, Text, View } from 'react-native';
import { Chip } from '@/components/Chip';
import { LANGS, useLang, useT } from '@/i18n';
import { colors, font, space } from '@/theme';

export default function Profile() {
  const t = useT();
  const { lang, setLang } = useLang();
  return (
    <View style={styles.page}>
      <Text style={font.title}>{t('profile.language')}</Text>
      <View style={styles.row}>
        {LANGS.map((l) => (
          <Chip key={l.code} label={l.label} selected={lang === l.code} onPress={() => setLang(l.code)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: space.lg, gap: space.md, backgroundColor: colors.bg },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
