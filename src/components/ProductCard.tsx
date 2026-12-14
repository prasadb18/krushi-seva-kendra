import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, elevation, radius, space, TAP, type, weight } from '@/theme';
import { Icon, type IconName } from './Icon';
import { ToxicityBadge, type Toxicity } from './ToxicityBadge';

export type ProductSummary = {
  name: string;
  sub: string; // "Active ingredient · pack size" or "45 kg bag · Urea"
  price: number;
  mrp: number;
  stock: number;
  toxicity?: Toxicity | null; // set for every pesticide
  imageUrl?: string | null;
  icon?: IconName; // category icon shown when there is no pack photo
};

type Props = {
  product: ProductSummary;
  onPress: () => void; // image and name open the product
  onAdd: () => void; // Add never navigates
  added?: boolean;
  onNotify?: () => void;
  onAskShop?: () => void;
};

export const LOW_STOCK = 5;

// The image is one tap target, so its label must carry the toxicity a screen reader would otherwise skip.
function useImageLabel(p: ProductSummary) {
  const t = useT();
  return p.toxicity ? `${p.name}, ${t(`toxColor.${p.toxicity}`)} · ${t(`toxicity.${p.toxicity}`)}` : p.name;
}
export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

// List card, category screen (design: DesignSystem §06).
export function ProductCard({ product: p, onPress, onAdd, added, onNotify, onAskShop }: Props) {
  const t = useT();
  const imageLabel = useImageLabel(p);
  const out = p.stock <= 0;
  return (
    <View style={[styles.card, styles.list, !out && elevation.card]}>
      <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={imageLabel}>
        <PackImage p={p} style={styles.listImage} faded={out} />
        {p.toxicity && (
          <View style={styles.badgeCorner}>
            <ToxicityBadge level={p.toxicity} compact />
          </View>
        )}
      </Pressable>
      <View style={styles.info}>
        <Pressable onPress={onPress} accessibilityRole="link">
          <Text style={type.labelL}>{p.name}</Text>
          <Text style={[type.caption, styles.muted, weight(400)]}>{p.sub}</Text>
        </Pressable>
        <StockTag stock={p.stock} compact />
        {out ? (
          <View style={styles.bottom}>
            {onNotify && (
              <Pressable accessibilityRole="button" onPress={onNotify} style={[styles.addBtn, styles.notify]}>
                <Icon name="alerts" size={18} color={colors.primary} />
                <Text style={[styles.addText, { color: colors.primary, fontSize: 15 }]}>{t('common.notifyMe')}</Text>
              </Pressable>
            )}
            {onAskShop && (
              <Pressable accessibilityRole="button" accessibilityLabel={t('common.askShop')} onPress={onAskShop} style={styles.askBtn}>
                <Icon name="whatsapp" size={20} color={colors.primary} />
              </Pressable>
            )}
          </View>
        ) : (
          <View style={[styles.bottom, { justifyContent: 'space-between', alignItems: 'flex-end' }]}>
            <Price price={p.price} mrp={p.mrp} big />
            <AddButton name={p.name} added={added} onAdd={onAdd} />
          </View>
        )}
      </View>
    </View>
  );
}

// Grid tile, home rows.
export function ProductTile({ product: p, onPress, onAdd, added }: Props) {
  const imageLabel = useImageLabel(p);
  return (
    <View style={[styles.card, styles.tile]}>
      <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={imageLabel} style={{ gap: space.sm }}>
        <View>
          <PackImage p={p} style={styles.tileImage} />
          {p.toxicity && (
            <View style={styles.badgeCorner}>
              <ToxicityBadge level={p.toxicity} compact />
            </View>
          )}
        </View>
        <Text style={type.label} numberOfLines={2}>{p.name}</Text>
        <Text style={[styles.muted, { ...weight(400), fontSize: 13, lineHeight: 16 }]} numberOfLines={1}>{p.sub}</Text>
      </Pressable>
      <View style={[styles.bottom, { justifyContent: 'space-between', alignItems: 'flex-end' }]}>
        <Price price={p.price} mrp={p.mrp} />
        <AddButton name={p.name} added={added} onAdd={onAdd} disabled={p.stock <= 0} />
      </View>
    </View>
  );
}

export function StockTag({ stock, compact }: { stock: number; compact?: boolean }) {
  const t = useT();
  const [label, bg, fg] =
    stock <= 0
      ? [t('stock.out'), colors.disabled, colors.neutralText]
      : stock <= LOW_STOCK
        ? [t('stock.low', { n: stock }), colors.warningTint, colors.warningText]
        : [t('stock.in'), colors.primaryTint, colors.primaryDark];
  return (
    <View style={[styles.stock, { backgroundColor: bg }, compact && styles.stockCompact]}>
      <Text style={[styles.stockText, { color: fg }, compact && { fontSize: 13 }]}>{label}</Text>
    </View>
  );
}

function Price({ price, mrp, big }: { price: number; mrp: number; big?: boolean }) {
  const t = useT();
  return (
    <View>
      <Text style={big ? styles.priceBig : styles.price}>{rupees(price)}</Text>
      {mrp > price && <Text style={styles.mrp}>{t('product.mrp', { amount: mrp.toLocaleString('en-IN') })}</Text>}
    </View>
  );
}

function AddButton({ name, added, onAdd, disabled }: { name: string; added?: boolean; onAdd: () => void; disabled?: boolean }) {
  const t = useT();
  if (added) {
    return (
      <View style={[styles.addBtn, { backgroundColor: colors.primaryTint, paddingHorizontal: 10 }]}>
        <Icon name="check" size={18} color={colors.primaryDark} strokeWidth={2.6} />
        <Text style={[styles.addText, { color: colors.primaryDark, fontSize: 15 }]}>{t('common.added')}</Text>
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.addItem', { name })}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onAdd}
      style={[styles.addBtn, { backgroundColor: disabled ? colors.disabled : colors.primary }]}
    >
      <Icon name="plus" size={18} color={disabled ? colors.disabledText : colors.onPrimary} strokeWidth={2.6} />
      <Text style={[styles.addText, disabled && { color: colors.disabledText }]}>{t('common.add')}</Text>
    </Pressable>
  );
}

function PackImage({ p, style, faded }: { p: ProductSummary; style: object; faded?: boolean }) {
  // ponytail: category icon on a tint stands in for the design's drawn pack art until real pack photos exist.
  return p.imageUrl ? (
    <Image source={{ uri: p.imageUrl }} style={[style, faded && { opacity: 0.45 }]} resizeMode="contain" />
  ) : (
    <View style={[style, styles.placeholder, faded && { backgroundColor: colors.skeleton }]}>
      <Icon name={p.icon ?? 'seeds'} size={44} color={faded ? colors.disabledText : colors.primary} strokeWidth={1.6} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
  },
  list: { flexDirection: 'row', gap: space.md, padding: space.md },
  tile: { width: 164, padding: 10, gap: space.sm, justifyContent: 'space-between' },
  listImage: { width: 96, height: 120, borderRadius: radius.tile },
  tileImage: { height: 100, borderRadius: radius.tile },
  placeholder: { backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  badgeCorner: { position: 'absolute', left: 6, top: 6 },
  info: { flex: 1, minWidth: 0, gap: space.xs },
  muted: { color: colors.textMuted },
  bottom: { flexDirection: 'row', gap: space.sm, marginTop: 'auto' },
  priceBig: { ...weight(800), fontSize: 20, lineHeight: 24, color: colors.text },
  price: { ...weight(700), fontSize: 18, lineHeight: 22, color: colors.text },
  mrp: { ...weight(400), fontSize: 13, lineHeight: 16, color: colors.textMuted, textDecorationLine: 'line-through' },
  addBtn: {
    height: TAP,
    paddingHorizontal: 14,
    borderRadius: radius.tile,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  addText: { ...weight(700), fontSize: 16, lineHeight: 20, color: colors.onPrimary },
  notify: { flex: 1, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.surface },
  askBtn: {
    width: TAP,
    height: TAP,
    borderRadius: radius.tile,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stock: { alignSelf: 'flex-start', height: 32, paddingHorizontal: space.md, borderRadius: 16, justifyContent: 'center' },
  stockCompact: { height: 26, paddingHorizontal: 10, borderRadius: 13 },
  stockText: { ...weight(700), fontSize: 14, lineHeight: 18 },
});
