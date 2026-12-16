import { useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { YStack, XStack, Text, Switch, Input, Label } from 'tamagui';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const [isLbs, setIsLbs] = useState(true);
  const [restTimer, setRestTimer] = useState('90');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const unit = await AsyncStorage.getItem('weightUnit');
    const timer = await AsyncStorage.getItem('restTimer');
    if (unit) setIsLbs(unit === 'lbs');
    if (timer) setRestTimer(timer);
  };

  const saveUnit = async (val: boolean) => {
    setIsLbs(val);
    await AsyncStorage.setItem('weightUnit', val ? 'lbs' : 'kg');
  };

  const saveTimer = async (val: string) => {
    setRestTimer(val);
    await AsyncStorage.setItem('restTimer', val);
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Settings', headerStyle: { backgroundColor: '#121212' }, headerTintColor: '#FFF' }} />
      <YStack flex={1} bg="#121212" padding="$4" gap="$6">
        <YStack gap="$2" bg="#1E1E1E" p="$4" borderRadius="$4">
          <XStack jc="space-between" ai="center">
            <YStack>
              <Text color="#FFF" fontSize="$5" fontWeight="bold">Weight Unit</Text>
              <Text color="#A0A0A0" fontSize="$3">{isLbs ? 'Pounds (lbs)' : 'Kilograms (kg)'}</Text>
            </YStack>
            <Switch size="$4" checked={isLbs} onCheckedChange={saveUnit} bg="#3B82F6">
              <Switch.Thumb bg="#FFF" />
            </Switch>
          </XStack>
        </YStack>

        <YStack gap="$2" bg="#1E1E1E" p="$4" borderRadius="$4">
          <Label color="#FFF" fontSize="$5" fontWeight="bold">Default Rest Timer (seconds)</Label>
          <Input 
            bg="#2D2D2D" 
            color="#FFF" 
            borderWidth={0} 
            keyboardType="number-pad"
            value={restTimer}
            onChangeText={saveTimer}
          />
        </YStack>
      </YStack>
    </>
  );
}
