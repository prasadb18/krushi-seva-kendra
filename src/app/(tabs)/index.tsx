import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { DoseBlock } from '@/components/DoseBlock';
import { ProductCard, ProductTile, type ProductSummary } from '@/components/ProductCard';
import { SafetyBlock } from '@/components/SafetyBlock';
import { Stepper } from '@/components/Stepper';
import { useT } from '@/i18n';
import { space, type } from '@/theme';

// ponytail: demo data to preview the design-system components on a phone. Home is rebuilt against
// Supabase in phase 3 (design/Main.dc.html). Safety values here are placeholders, not from a real label.
const DEMO: ProductSummary[] = [
  { name: 'Demo Insecticide 5% SG', sub: 'Demo ingredient 5% SG · 100 g', price: 285, mrp: 340, stock: 12, toxicity: 'yellow', icon: 'insecticides' },
  { name: 'Demo Fungicide 18.5% SC', sub: 'Demo ingredient · 60 ml', price: 950, mrp: 1100, stock: 0, toxicity: 'green', icon: 'fungicides' },
  { name: 'Demo Urea 46% N', sub: '45 kg · Urea', price: 267, mrp: 267, stock: 3, icon: 'fertilizers' },
];

export default function Home() {
  const t = useT();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState<Record<number, boolean>>({});
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={type.display}>{t('home.greeting')}</Text>
      {DEMO.map((p, i) => (
        <ProductCard key={i} product={p} added={added[i]} onPress={() => {}} onAdd={() => setAdded({ ...added, [i]: true })}
          onNotify={() => {}} onAskShop={() => {}} />
      ))}
      <ScrollView horizontal contentContainerStyle={{ gap: space.md }}>
        {DEMO.map((p, i) => (
          <ProductTile key={i} product={p} onPress={() => {}} onAdd={() => {}} />
        ))}
      </ScrollView>
      <DoseBlock perAcre="[label]" waterPerAcre="200 L" perPump="[label]" verified={false} />
      <SafetyBlock toxicity="yellow" waitingDays={0} />
      <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
        <Stepper value={qty} onChange={setQty} />
        <View style={{ flex: 1 }}>
          <Button title={t('common.addToCart')} subtitle={t.en('common.addToCart')} icon="cart" onPress={() => {}} />
        </View>
      </View>
      <Button title={t('common.askShop')} subtitle={t.en('common.askShop')} variant="secondary" onPress={() => {}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: space.lg, gap: space.lg, paddingBottom: space.xxxl },
});
