import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { AnimationProvider } from '@/lib/animation';
import { ReminderProvider } from '@/lib/reminders';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AnimationProvider>
      <ReminderProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="settings" options={{ title: 'Settings', headerBackTitle: 'Back' }} />
            <Stack.Screen name="kana" options={{ title: 'Kana dojo', headerBackTitle: 'Back' }} />
          </Stack>
        </ThemeProvider>
      </ReminderProvider>
    </AnimationProvider>
  );
}
