import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { YStack, Text, XStack, Input, ScrollView, Button, Spinner } from 'tamagui';
import { Search, Plus } from '@tamagui/lucide-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { Exercise } from '../../db/types';

export default function ExercisesScreen() {
  const db = useSQLiteContext();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    try {
      const allExercises = await db.getAllAsync<Exercise>('SELECT * FROM exercises ORDER BY name ASC');
      setExercises(allExercises);
    } catch (error) {
      console.error('Failed to load exercises', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredExercises = exercises.filter(
    (ex) => 
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      ex.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <YStack flex={1} bg="#121212" padding="$4">
      {/* Search and Add Area */}
      <XStack gap="$3" mb="$4" ai="center">
        <XStack flex={1} bg="#1E1E1E" borderRadius="$4" ai="center" px="$3" height="$4">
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
        <Button 
          bg="#00D4AA"
          icon={<Plus size={20} color="#121212" />} 
          circular 
          size="$4" 
          onPress={() => {
            router.push('/add-exercise');
          }} 
        />
      </XStack>

      {/* List Area */}
      {loading ? (
        <YStack flex={1} jc="center" ai="center">
          <Spinner color="#00D4AA" />
        </YStack>
      ) : (
        <ScrollView flex={1} showsVerticalScrollIndicator={false}>
          <YStack gap="$3" pb="$6">
            {filteredExercises.map((ex) => (
              <XStack 
                key={ex.id} 
                bg="#1E1E1E" 
                p="$4" 
                borderRadius="$4" 
                ai="center" 
                jc="space-between"
              >
                <YStack>
                  <Text color="#FFF" fontSize="$5" fontWeight="600">{ex.name}</Text>
                  <Text color="#A0A0A0" fontSize="$3" mt="$1">
                    {ex.muscleGroup.toUpperCase()} • {ex.equipment}
                  </Text>
                </YStack>
                {ex.isCustom ? (
                  <Text color="#3B82F6" fontSize="$2" fontWeight="bold">CUSTOM</Text>
                ) : null}
              </XStack>
            ))}
            {filteredExercises.length === 0 && (
              <YStack ai="center" mt="$8">
                <Text color="#A0A0A0">No exercises found.</Text>
              </YStack>
            )}
          </YStack>
        </ScrollView>
      )}
    </YStack>
  );
}
