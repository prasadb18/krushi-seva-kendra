import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, font, radius, space } from '@/theme';
import { ToxicityBadge, type Toxicity } from './ToxicityBadge';

// ponytail: minimal shape for now; replace with the Supabase row type in phase 2.
export type ProductSummary = {
  name: string;
  ingredient?: string;
  packSize: string;
  price: number;
  mrp: number;
  imageUrl?: string;
  toxicity?: Toxicity; // set for every pesticide
};

const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

export function ProductCard({ product: p, onPress }: { product: ProductSummary; onPress: () => void }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
      {p.imageUrl ? (
        <Image source={{ uri: p.imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Ionicons name="leaf" size={40} color={colors.primary} />
        </View>
      )}
      <View style={styles.info}>
        <Text style={font.title} numberOfLines={2}>
          {p.name}
        </Text>
        {p.ingredient && (
          <Text style={styles.muted} numberOfLines={1}>
            {p.ingredient}
          </Text>
        )}
        <Text style={styles.muted}>{p.packSize}</Text>
        <View style={styles.priceRow}>
          <Text style={[font.title, { color: colors.primary }]}>{rupees(p.price)}</Text>
          {p.mrp > p.price && (
            <Text style={[styles.muted, styles.strike]}>{t('product.mrp', { amount: p.mrp.toLocaleString('en-IN') })}</Text>
          )}
        </View>
        {p.toxicity && <ToxicityBadge level={p.toxicity} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.md,
    borderRadius: radius,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: 96, height: 96, borderRadius: radius },
  placeholder: { backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: space.xs },
  muted: { ...font.small, color: colors.textMuted },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  strike: { textDecorationLine: 'line-through' },
});
