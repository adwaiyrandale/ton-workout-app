import { useState, useCallback } from 'react';
import { YStack, Text, ScrollView, Spinner, XStack } from 'tamagui';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from 'expo-router';

interface HistoryWorkout {
  id: string;
  date: number;
  duration: number;
  totalVolume: number;
  exerciseCount: number;
}

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const [workouts, setWorkouts] = useState<HistoryWorkout[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      const results = await db.getAllAsync<any>(
        `SELECT 
           w.id,
           w.date,
           w.duration,
           COUNT(DISTINCT we.id) as exerciseCount,
           SUM(ws.weight * ws.reps) as totalVolume
         FROM workouts w
         LEFT JOIN workout_exercises we ON w.id = we.workoutId
         LEFT JOIN workout_sets ws ON we.id = ws.workoutExerciseId AND ws.isCompleted = 1
         GROUP BY w.id
         ORDER BY w.date DESC`
      );
      setWorkouts(results);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  return (
    <YStack flex={1} bg="#121212" padding="$4">
      {loading ? (
        <YStack flex={1} jc="center" ai="center">
          <Spinner color="#00D4AA" />
        </YStack>
      ) : (
        <ScrollView flex={1} showsVerticalScrollIndicator={false}>
          <YStack gap="$3" pb="$6">
            <Text color="#FFF" fontSize="$6" fontWeight="bold" mb="$2">Completed Workouts</Text>
            
            {workouts.length === 0 ? (
              <Text color="#A0A0A0" textAlign="center" mt="$8">No workouts logged yet.</Text>
            ) : (
              workouts.map((w) => (
                <YStack key={w.id} bg="#1E1E1E" p="$4" borderRadius="$4">
                  <Text color="#FFF" fontWeight="bold" fontSize="$5">
                    {new Date(w.date).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit'
                    })}
                  </Text>
                  
                  <XStack mt="$2" gap="$4">
                    <YStack>
                      <Text color="#A0A0A0" fontSize="$3">Volume</Text>
                      <Text color="#FFF" fontWeight="600">{w.totalVolume || 0} lbs</Text>
                    </YStack>
                    <YStack>
                      <Text color="#A0A0A0" fontSize="$3">Exercises</Text>
                      <Text color="#FFF" fontWeight="600">{w.exerciseCount || 0}</Text>
                    </YStack>
                  </XStack>
                </YStack>
              ))
            )}
          </YStack>
        </ScrollView>
      )}
    </YStack>
  );
}
