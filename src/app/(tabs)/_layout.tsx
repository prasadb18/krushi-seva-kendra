import { Link, Tabs } from 'expo-router';
import { Pressable } from 'react-native';
import { Icon } from '@/components/Icon';
import { TABS, TabBar } from '@/components/TabBar';
import { useT } from '@/i18n';
import { colors, TAP, type } from '@/theme';

export default function TabLayout() {
  const t = useT();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.onPrimary,
        headerTitleStyle: { ...type.title2, color: colors.onPrimary },
        sceneStyle: { backgroundColor: colors.background },
        headerRight: () => (
          <Link href="/profile" asChild>
            <Pressable
              accessibilityLabel={t('profile.title')}
              style={{ width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center', marginRight: 4 }}
            >
              <Icon name="user" color={colors.onPrimary} />
            </Pressable>
          </Link>
        ),
      }}
    >
      {Object.entries(TABS).map(([name, meta]) => (
        <Tabs.Screen key={name} name={name} options={{ title: name === 'index' ? t('app.name') : t(meta.label) }} />
      ))}
    </Tabs>
  );
}
