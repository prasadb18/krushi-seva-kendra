import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Button } from '@/components/Button';
import { ProductCard, type ProductSummary } from '@/components/ProductCard';
import { SafetyBlock } from '@/components/SafetyBlock';
import { Stepper } from '@/components/Stepper';
import { useT } from '@/i18n';
import { colors, font, space } from '@/theme';

// ponytail: demo data to preview components on a phone; Home is rebuilt against Supabase in phase 3.
const SAMPLE: ProductSummary = {
  name: 'Demo Insecticide',
  ingredient: 'Demo ingredient 18.5% SC',
  packSize: '60 ml',
  price: 950,
  mrp: 1100,
  toxicity: 'yellow',
};

export default function Home() {
  const t = useT();
  const [qty, setQty] = useState(1);
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={font.heading}>{t('home.greeting')}</Text>
      <Text style={[font.small, { color: colors.textMuted }]}>{t('common.sample')}</Text>
      <ProductCard product={SAMPLE} onPress={() => {}} />
      <SafetyBlock toxicity="yellow" dose="2 ml / L" waitingDays={7} />
      <Stepper value={qty} onChange={setQty} min={1} />
      <Button title={t('common.addToCart')} onPress={() => {}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.lg, gap: space.lg, backgroundColor: colors.bg },
});
