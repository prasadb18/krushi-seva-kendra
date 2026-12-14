import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT, type TKey } from '@/i18n';
import { colors, elevation, weight } from '@/theme';
import { Icon, type IconName } from './Icon';

export const TABS: Record<string, { label: TKey; icon: IconName }> = {
  index: { label: 'tab.home', icon: 'home' },
  categories: { label: 'tab.categories', icon: 'all' },
  doctor: { label: 'tab.doctor', icon: 'cropDoctor' },
  cart: { label: 'tab.cart', icon: 'cart' },
  khata: { label: 'tab.khata', icon: 'khata' },
};

// Design: DesignSystem §09. 80 px tall, active tab gets a Leaf-50 pill, Crop Doctor raised in turmeric,
// cart count badge in turmeric (pass it as the cart screen's tabBarBadge option).
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const t = useT();
  return (
    <View style={[styles.bar, { height: 80 + insets.bottom, paddingBottom: insets.bottom }]} role="tablist">
      {state.routes.map((route, i) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const focused = i === state.index;
        const raised = route.name === 'doctor';
        const badge = descriptors[route.key].options.tabBarBadge;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        const fg = focused ? colors.primaryDark : raised ? colors.text : colors.textMuted;
        const sub = t.en(meta.label);
        return (
          <Pressable
            key={route.key}
            role="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={t(meta.label)}
            onPress={onPress}
            style={styles.item}
          >
            {raised ? (
              <View style={[styles.raised, elevation.raised]}>
                <Icon name={meta.icon} size={28} color={colors.text} />
              </View>
            ) : (
              <View style={[styles.pill, focused && { backgroundColor: colors.primaryTint }]}>
                <Icon name={meta.icon} color={fg} />
                {!!badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                )}
              </View>
            )}
            <Text style={[styles.label, { color: fg }, (focused || raised) && weight(700)]} numberOfLines={1}>
              {t(meta.label)}
            </Text>
            {sub && (
              <Text style={[styles.sub, { color: raised && !focused ? colors.textMuted : fg }]} numberOfLines={1}>
                {sub}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 2, paddingBottom: 8 },
  pill: { width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  raised: {
    position: 'absolute',
    top: -24,
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: colors.background,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...weight(600), fontSize: 14, lineHeight: 18 },
  sub: { ...weight(500), fontSize: 12, lineHeight: 14 },
  badge: {
    position: 'absolute',
    top: -4,
    right: 6,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { ...weight(800), fontSize: 12, lineHeight: 16, color: colors.text },
});
