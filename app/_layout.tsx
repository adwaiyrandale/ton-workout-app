import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { TamaguiProvider, Theme } from 'tamagui';
import { SQLiteProvider } from 'expo-sqlite';
import tamaguiConfig from '../tamagui.config';
import { initDb } from '../db/schema';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="tonworkout.db" onInit={initDb}>
      <TamaguiProvider config={tamaguiConfig} defaultTheme="dark">
        <ThemeProvider value={DarkTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="add-exercise" options={{ presentation: 'modal', title: 'Add Custom Exercise' }} />
          </Stack>
        </ThemeProvider>
      </TamaguiProvider>
    </SQLiteProvider>
  );
}
