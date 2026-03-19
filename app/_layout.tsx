import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { DisneyTheme } from '@/constants/disney-theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppStateProvider } from '@/state/app-state';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <AppStateProvider>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <LinearGradient
          colors={isDark ? DisneyTheme.gradient.dark : DisneyTheme.gradient.light}
          locations={isDark ? DisneyTheme.gradient.darkLocations : DisneyTheme.gradient.lightLocations}
          style={{ flex: 1 }}
        >
          <Stack screenOptions={{ contentStyle: { backgroundColor: 'transparent' } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </LinearGradient>
        <StatusBar style="light" />
      </ThemeProvider>
    </AppStateProvider>
  );
}
