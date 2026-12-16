import { useState, useEffect } from 'react';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { YStack, XStack, Text, Button, ScrollView, Input, Label } from 'tamagui';
import { Plus, Check, Trash } from '@tamagui/lucide-icons';
import { useSQLiteContext } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

interface TemplateExerciseType {
  id: string; // The exerciseId
  exerciseName: string;
  targetSets: number;
  targetReps: number;
  targetWeight: number | null;
  order: number;
}

export default function TemplateEditorScreen() {
  const { id } = useLocalSearchParams();
  const isNew = id === 'new';
  const db = useSQLiteContext();
  
  const [name, setName] = useState('');
  const [exercises, setExercises] = useState<TemplateExerciseType[]>([]);
  const [loading, setLoading] = useState(!isNew);

  useEffect(() => {
    if (!isNew) {
      loadTemplateData();
    }
  }, [id]);

  const loadTemplateData = async () => {
    try {
      const template = await db.getFirstAsync<{ name: string }>(
        'SELECT name FROM templates WHERE id = ?',
        [id as string]
      );
      if (template) setName(template.name);

      const dbExercises = await db.getAllAsync<any>(
        `SELECT te.exerciseId as id, e.name as exerciseName, te.targetSets, te.targetReps, te.targetWeight, te."order" 
         FROM template_exercises te 
         JOIN exercises e ON te.exerciseId = e.id 
         WHERE te.templateId = ? 
         ORDER BY te."order" ASC`,
        [id as string]
      );
      setExercises(dbExercises);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      const templateId = isNew ? Crypto.randomUUID() : (id as string);
      const timestamp = Date.now();

      if (isNew) {
        await db.runAsync(
          'INSERT INTO templates (id, name, createdAt, updatedAt) VALUES (?, ?, ?, ?)',
          templateId, name.trim(), timestamp, timestamp
        );
      } else {
        await db.runAsync(
          'UPDATE templates SET name = ?, updatedAt = ? WHERE id = ?',
          name.trim(), timestamp, templateId
        );
        // Clear old exercises to re-insert
        await db.runAsync('DELETE FROM template_exercises WHERE templateId = ?', [templateId]);
      }

      for (let i = 0; i < exercises.length; i++) {
        const ex = exercises[i];
        await db.runAsync(
          'INSERT INTO template_exercises (templateId, exerciseId, targetSets, targetReps, targetWeight, "order") VALUES (?, ?, ?, ?, ?, ?)',
          templateId, ex.id, ex.targetSets, ex.targetReps, ex.targetWeight || 0, i + 1
        );
      }

      router.back();
    } catch (error) {
      console.error('Failed to save template', error);
    }
  };

  const removeExercise = (exerciseId: string) => {
    setExercises(prev => prev.filter(e => e.id !== exerciseId));
  };

  const updateExercise = (exerciseId: string, field: keyof TemplateExerciseType, value: string) => {
    setExercises(prev => prev.map(e => {
      if (e.id === exerciseId) {
        return { ...e, [field]: parseFloat(value) || 0 };
      }
      return e;
    }));
  };

  // Temporarily use a random exercise to mock "Add Exercise" for the editor
  // In a real flow, this would open a selection modal and return the selected exercise
  const addMockExercise = async () => {
    const randomEx = await db.getFirstAsync<any>('SELECT id, name FROM exercises ORDER BY RANDOM() LIMIT 1');
    if (randomEx) {
      setExercises(prev => [
        ...prev,
        {
          id: randomEx.id,
          exerciseName: randomEx.name,
          targetSets: 3,
          targetReps: 10,
          targetWeight: 0,
          order: prev.length + 1
        }
      ]);
    }
  };

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: isNew ? 'New Routine' : 'Edit Routine', 
          headerStyle: { backgroundColor: '#121212' }, 
          headerTintColor: '#FFF',
          headerRight: () => (
            <Button size="$3" bg="transparent" onPress={handleSave}>
              <Text color="#00D4AA" fontWeight="bold">Save</Text>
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
              <YStack gap="$2">
                <Label color="#A0A0A0">Routine Name</Label>
                <Input 
                  value={name} 
                  onChangeText={setName} 
                  placeholder="e.g. Push Day" 
                  bg="#1E1E1E" 
                  borderWidth={0} 
                  color="#FFF" 
                  fontSize="$5"
                  fontWeight="bold"
                />
              </YStack>

              <YStack gap="$4">
                <Text color="#A0A0A0">Exercises</Text>
                {exercises.map((ex, index) => (
                  <YStack key={ex.id + index} bg="#1E1E1E" p="$4" borderRadius="$4" gap="$3">
                    <XStack jc="space-between" ai="center">
                      <Text color="#00D4AA" fontWeight="bold" fontSize="$5">
                        {ex.exerciseName}
                      </Text>
                      <Button size="$2" bg="transparent" p="$1" onPress={() => removeExercise(ex.id)}>
                         <Trash size={18} color="#EF4444" />
                      </Button>
                    </XStack>
                    
                    <XStack gap="$3" ai="center" mt="$2">
                      <YStack flex={1} gap="$1">
                         <Text color="#A0A0A0" fontSize="$2" textAlign="center">SETS</Text>
                         <Input 
                            bg="#2D2D2D" borderWidth={0} color="#FFF" keyboardType="number-pad" textAlign="center"
                            value={ex.targetSets.toString()}
                            onChangeText={(v) => updateExercise(ex.id, 'targetSets', v)}
                         />
                      </YStack>
                      <YStack flex={1} gap="$1">
                         <Text color="#A0A0A0" fontSize="$2" textAlign="center">REPS</Text>
                         <Input 
                            bg="#2D2D2D" borderWidth={0} color="#FFF" keyboardType="number-pad" textAlign="center"
                            value={ex.targetReps.toString()}
                            onChangeText={(v) => updateExercise(ex.id, 'targetReps', v)}
                         />
                      </YStack>
                      <YStack flex={1} gap="$1">
                         <Text color="#A0A0A0" fontSize="$2" textAlign="center">WT</Text>
                         <Input 
                            bg="#2D2D2D" borderWidth={0} color="#FFF" keyboardType="decimal-pad" textAlign="center"
                            value={ex.targetWeight ? ex.targetWeight.toString() : ''}
                            onChangeText={(v) => updateExercise(ex.id, 'targetWeight', v)}
                         />
                      </YStack>
                    </XStack>
                  </YStack>
                ))}

                <Button 
                  bg="transparent" 
                  borderWidth={1} 
                  borderColor="#2D2D2D" 
                  mt="$2" 
                  icon={<Plus size={18} color="#00D4AA" />}
                  onPress={addMockExercise}
                >
                  <Text color="#00D4AA" fontWeight="bold">Add Exercise</Text>
                </Button>
              </YStack>
            </YStack>
          </ScrollView>
        )}
      </YStack>
    </>
  );
}
