import { Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, font } from '@/theme';

export default function Cart() {
  const t = useT();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
      <Text style={font.body}>{t('common.comingSoon')}</Text>
    </View>
  );
}
