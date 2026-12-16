import { useState, useCallback } from 'react';
import { YStack, Text, XStack, ScrollView, Button, Spinner } from 'tamagui';
import { Plus, Play } from '@tamagui/lucide-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

interface TemplateType {
  id: string;
  name: string;
  exerciseCount: number;
}

export default function TemplatesScreen() {
  const db = useSQLiteContext();
  const [templates, setTemplates] = useState<TemplateType[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTemplates = async () => {
    try {
      const results = await db.getAllAsync<any>(
        `SELECT 
           t.id, 
           t.name, 
           COUNT(te.exerciseId) as exerciseCount 
         FROM templates t 
         LEFT JOIN template_exercises te ON t.id = te.templateId 
         GROUP BY t.id 
         ORDER BY t.createdAt DESC`
      );
      setTemplates(results);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTemplates();
    }, [])
  );

  const startFromTemplate = async (templateId: string) => {
    try {
      const workoutId = Crypto.randomUUID();
      const date = Date.now();
      await db.runAsync(
        'INSERT INTO workouts (id, date, duration, templateId) VALUES (?, ?, ?, ?)',
        workoutId, date, 0, templateId
      );

      // Copy template exercises to workout exercises
      const templateExercises = await db.getAllAsync<any>(
        'SELECT exerciseId, "order", targetSets, targetReps, targetWeight FROM template_exercises WHERE templateId = ?',
        [templateId]
      );

      for (const tempEx of templateExercises) {
        const weId = Crypto.randomUUID();
        await db.runAsync(
          'INSERT INTO workout_exercises (id, workoutId, exerciseId, "order") VALUES (?, ?, ?, ?)',
          weId, workoutId, tempEx.exerciseId, tempEx.order
        );
        
        // Copy sets
        for (let i = 0; i < tempEx.targetSets; i++) {
          const wsId = Crypto.randomUUID();
          await db.runAsync(
            'INSERT INTO workout_sets (id, workoutExerciseId, weight, reps, isCompleted, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
            wsId, weId, tempEx.targetWeight || 0, tempEx.targetReps, 0, Date.now() + i
          );
        }
      }

      router.push(`/workout/${workoutId}`);
    } catch (e) {
      console.error('Failed to start template', e);
    }
  };

  return (
    <YStack flex={1} bg="#121212" padding="$4">
      {loading ? (
        <YStack flex={1} jc="center" ai="center">
          <Spinner color="#00D4AA" />
        </YStack>
      ) : (
        <>
          <XStack jc="space-between" ai="center" mb="$4">
            <Text color="#FFF" fontSize="$6" fontWeight="bold">My Routines</Text>
            <Button 
              size="$3" 
              bg="#00D4AA" 
              icon={<Plus size={16} color="#121212" />} 
              onPress={() => router.push('/template/new')}
            >
              <Text color="#121212" fontWeight="bold">New</Text>
            </Button>
          </XStack>

          <ScrollView flex={1} showsVerticalScrollIndicator={false}>
            <YStack gap="$3" pb="$6">
              {templates.length === 0 ? (
                <YStack ai="center" mt="$8" gap="$2">
                  <Text color="#A0A0A0">No templates created yet.</Text>
                  <Text color="#A0A0A0" fontSize="$3">Tap 'New' to build your first routine.</Text>
                </YStack>
              ) : (
                templates.map(t => (
                  <YStack key={t.id} bg="#1E1E1E" p="$4" borderRadius="$4" gap="$3">
                    <XStack jc="space-between" ai="flex-start">
                      <YStack>
                        <Text color="#FFF" fontSize="$5" fontWeight="bold">{t.name}</Text>
                        <Text color="#A0A0A0" fontSize="$3" mt="$1">{t.exerciseCount} exercises</Text>
                      </YStack>
                      <Button bg="transparent" p="$2" onPress={() => router.push(`/template/${t.id}`)}>
                        <Text color="#3B82F6" fontWeight="bold">Edit</Text>
                      </Button>
                    </XStack>
                    
                    <Button 
                      bg="#2D2D2D" 
                      mt="$2" 
                      icon={<Play size={16} color="#00D4AA" />}
                      onPress={() => startFromTemplate(t.id)}
                    >
                      <Text color="#FFF" fontWeight="bold">Start Routine</Text>
                    </Button>
                  </YStack>
                ))
              )}
            </YStack>
          </ScrollView>
        </>
      )}
    </YStack>
  );
}
