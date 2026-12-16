import { useState, useEffect } from 'react';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { YStack, XStack, Text, Button, ScrollView, Input } from 'tamagui';
import { Plus, Check, MoreVertical } from '@tamagui/lucide-icons';
import { useSQLiteContext } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

interface SetType {
  id: string;
  weight: number;
  reps: number;
  isCompleted: boolean;
}

interface WorkoutExerciseType {
  id: string;
  exerciseName: string;
  sets: SetType[];
}

export default function WorkoutScreen() {
  const { id } = useLocalSearchParams();
  const db = useSQLiteContext();
  const [exercises, setExercises] = useState<WorkoutExerciseType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkoutData();
  }, []);

  const loadWorkoutData = async () => {
    try {
      const dbExercises = await db.getAllAsync<any>(
        `SELECT we.id, e.name as exerciseName 
         FROM workout_exercises we 
         JOIN exercises e ON we.exerciseId = e.id 
         WHERE we.workoutId = ? 
         ORDER BY we."order" ASC`,
        [id as string]
      );

      const exercisesWithSets = await Promise.all(
        dbExercises.map(async (ex: any) => {
          const sets = await db.getAllAsync<any>(
            `SELECT id, weight, reps, isCompleted FROM workout_sets WHERE workoutExerciseId = ? ORDER BY timestamp ASC`,
            [ex.id]
          );
          return {
            id: ex.id,
            exerciseName: ex.exerciseName,
            sets: sets.map((s: any) => ({ ...s, isCompleted: Boolean(s.isCompleted) }))
          };
        })
      );
      
      setExercises(exercisesWithSets);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addSet = async (workoutExerciseId: string) => {
    const setId = Crypto.randomUUID();
    await db.runAsync(
      'INSERT INTO workout_sets (id, workoutExerciseId, weight, reps, isCompleted, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
      [setId, workoutExerciseId, 0, 0, 0, Date.now()]
    );
    loadWorkoutData();
  };

  const updateSet = async (setId: string, field: 'weight' | 'reps', value: string) => {
    const num = parseFloat(value) || 0;
    await db.runAsync(`UPDATE workout_sets SET ${field} = ? WHERE id = ?`, [num, setId]);
    loadWorkoutData(); // for simplicity reloading, but optimistic UI would be better
  };

  const toggleSetComplete = async (setId: string, isCompleted: boolean) => {
    await db.runAsync('UPDATE workout_sets SET isCompleted = ? WHERE id = ?', [isCompleted ? 0 : 1, setId]);
    loadWorkoutData();
  };

  const finishWorkout = async () => {
    // calculate duration etc.
    router.back();
  };

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: 'Workout', 
          headerStyle: { backgroundColor: '#121212' }, 
          headerTintColor: '#FFF',
          headerRight: () => (
            <Button size="$3" bg="#00D4AA" onPress={finishWorkout}>
              <Text color="#121212" fontWeight="bold">Finish</Text>
            </Button>
          )
        }} 
      />
      <YStack flex={1} bg="#121212" padding="$4">
        {loading ? (
          <Text color="#FFF">Loading...</Text>
        ) : (
          <ScrollView flex={1} showsVerticalScrollIndicator={false}>
            <YStack gap="$6" pb="$8">
              {exercises.map((ex, index) => (
                <YStack key={ex.id} bg="#1E1E1E" p="$4" borderRadius="$4" gap="$3">
                  <XStack jc="space-between" ai="center">
                    <Text color="#00D4AA" fontWeight="bold" fontSize="$5">
                      {ex.exerciseName}
                    </Text>
                    <MoreVertical size={20} color="#A0A0A0" />
                  </XStack>
                  
                  {/* Sets Header */}
                  {ex.sets.length > 0 && (
                     <XStack mt="$2" jc="space-between" pr="$8">
                       <Text color="#A0A0A0" w={40} textAlign="center">SET</Text>
                       <Text color="#A0A0A0" flex={1} textAlign="center">LBS</Text>
                       <Text color="#A0A0A0" flex={1} textAlign="center">REPS</Text>
                     </XStack>
                  )}

                  {/* Sets Rows */}
                  {ex.sets.map((set, setIndex) => (
                    <XStack key={set.id} ai="center" gap="$3" opacity={set.isCompleted ? 0.6 : 1}>
                      <Text color="#FFF" w={40} textAlign="center" fontWeight="bold">
                        {setIndex + 1}
                      </Text>
                      
                      <Input 
                        flex={1} 
                        bg="#2D2D2D" 
                        borderWidth={0} 
                        color="#FFF" 
                        keyboardType="decimal-pad"
                        defaultValue={set.weight ? set.weight.toString() : ''}
                        onChangeText={(val) => updateSet(set.id, 'weight', val)}
                        textAlign="center"
                      />
                      
                      <Input 
                        flex={1} 
                        bg="#2D2D2D" 
                        borderWidth={0} 
                        color="#FFF" 
                        keyboardType="number-pad"
                        defaultValue={set.reps ? set.reps.toString() : ''}
                        onChangeText={(val) => updateSet(set.id, 'reps', val)}
                        textAlign="center"
                      />
                      
                      <Button 
                        size="$3" 
                        w={40} 
                        p={0} 
                        bg={set.isCompleted ? "#00D4AA" : "#2D2D2D"} 
                        onPress={() => toggleSetComplete(set.id, set.isCompleted)}
                      >
                        <Check size={16} color={set.isCompleted ? "#121212" : "#A0A0A0"} />
                      </Button>
                    </XStack>
                  ))}

                  <Button 
                    bg="transparent" 
                    borderWidth={1} 
                    borderColor="#2D2D2D" 
                    mt="$2" 
                    onPress={() => addSet(ex.id)}
                  >
                    <Text color="#00D4AA" fontWeight="bold">+ Add Set</Text>
                  </Button>
                </YStack>
              ))}

              <Button 
                bg="#00D4AA" 
                size="$5" 
                mt="$4" 
                onPress={() => router.push(`/select-exercise?workoutId=${id}`)}
              >
                <Text color="#121212" fontWeight="bold" fontSize="$5">Add Exercise</Text>
              </Button>
            </YStack>
          </ScrollView>
        )}
      </YStack>
    </>
  );
}
