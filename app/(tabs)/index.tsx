import { YStack, Text, Button } from 'tamagui';
import { Plus } from '@tamagui/lucide-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

export default function HomeScreen() {
  const db = useSQLiteContext();

  const startEmptyWorkout = async () => {
    try {
      const id = Crypto.randomUUID();
      const date = Date.now();
      await db.runAsync(
        'INSERT INTO workouts (id, date, duration) VALUES (?, ?, ?)',
        id, date, 0
      );
      router.push(`/workout/${id}`);
    } catch (error) {
      console.error('Failed to start workout', error);
    }
  };

  return (
    <YStack flex={1} bg="#121212" padding="$4" jc="center" ai="center">
      <Text color="#FFF" fontSize="$7" fontWeight="bold" mb="$2">Ton Tracker</Text>
      <Text color="#A0A0A0" mb="$8">Log your workouts easily.</Text>

      <Button 
        size="$6" 
        bg="#00D4AA" 
        icon={<Plus size={24} color="#121212" />} 
        onPress={startEmptyWorkout}
        width="100%"
        borderRadius="$4"
      >
        <Text color="#121212" fontWeight="bold" fontSize="$5">
          Start Empty Workout
        </Text>
      </Button>
    </YStack>
  );
}
