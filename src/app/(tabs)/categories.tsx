import { Text, View } from 'react-native';
import { useT } from '@/i18n';
import { type } from '@/theme';

export default function Categories() {
  const t = useT();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={type.body}>{t('common.comingSoon')}</Text>
    </View>
  );
}
