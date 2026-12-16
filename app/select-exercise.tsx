import { useState, useEffect } from 'react';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { YStack, Text, XStack, Input, ScrollView, Button } from 'tamagui';
import { Search } from '@tamagui/lucide-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { Exercise } from '../db/types';
import * as Crypto from 'expo-crypto';

export default function SelectExerciseScreen() {
  const { workoutId } = useLocalSearchParams();
  const db = useSQLiteContext();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    const allExercises = await db.getAllAsync<Exercise>('SELECT * FROM exercises ORDER BY name ASC');
    setExercises(allExercises);
  };

  const addExerciseToWorkout = async (exerciseId: string) => {
    const id = Crypto.randomUUID();
    // Get max order
    const result = await db.getFirstAsync<{ maxOrder: number }>(
      'SELECT MAX("order") as maxOrder FROM workout_exercises WHERE workoutId = ?',
      [workoutId as string]
    );
    const order = (result?.maxOrder || 0) + 1;

    await db.runAsync(
      'INSERT INTO workout_exercises (id, workoutId, exerciseId, "order") VALUES (?, ?, ?, ?)',
      [id, workoutId as string, exerciseId, order]
    );
    
    // Auto-add one empty set immediately
    const setId = Crypto.randomUUID();
    await db.runAsync(
      'INSERT INTO workout_sets (id, workoutExerciseId, weight, reps, isCompleted, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
      [setId, id, 0, 0, 0, Date.now()]
    );

    router.back();
  };

  const filteredExercises = exercises.filter(
    (ex) => 
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      ex.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Select Exercise', presentation: 'modal' }} />
      <YStack flex={1} bg="#121212" padding="$4">
        <XStack bg="#1E1E1E" borderRadius="$4" ai="center" px="$3" height="$4" mb="$4">
          <Search size={18} color="#A0A0A0" />
          <Input 
            flex={1}
            borderWidth={0}
            bg="transparent"
            color="#FFF"
            placeholder="Search exercises..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            focusStyle={{ outlineWidth: 0 }}
          />
        </XStack>

        <ScrollView flex={1} showsVerticalScrollIndicator={false}>
          <YStack gap="$2" pb="$6">
            {filteredExercises.map((ex) => (
              <XStack 
                key={ex.id} 
                bg="#1E1E1E" 
                p="$3" 
                borderRadius="$4" 
                ai="center" 
                jc="space-between"
                onPress={() => addExerciseToWorkout(ex.id)}
                pressStyle={{ opacity: 0.7 }}
              >
                <YStack>
                  <Text color="#FFF" fontSize="$4" fontWeight="600">{ex.name}</Text>
                  <Text color="#A0A0A0" fontSize="$3">{ex.muscleGroup}</Text>
                </YStack>
              </XStack>
            ))}
          </YStack>
        </ScrollView>
      </YStack>
    </>
  );
}
