import { useState } from 'react';
import { router } from 'expo-router';
import { YStack, Text, Input, Button, Label, RadioGroup, XStack } from 'tamagui';
import { useSQLiteContext } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

export default function AddExerciseScreen() {
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('chest');
  const [equipment, setEquipment] = useState('dumbbell');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const id = Crypto.randomUUID();
      await db.runAsync(
        'INSERT INTO exercises (id, name, muscleGroup, equipment, isCustom) VALUES (?, ?, ?, ?, ?)',
        id, name.trim(), muscleGroup, equipment, 1
      );
      router.back();
    } catch (error) {
      console.error('Failed to save exercise', error);
      setLoading(false);
    }
  };

  return (
    <YStack flex={1} bg="#121212" padding="$4" gap="$4">
      <YStack gap="$2">
        <Label color="#FFF">Exercise Name</Label>
        <Input 
          value={name} 
          onChangeText={setName} 
          placeholder="e.g. Hex Press" 
          bg="#1E1E1E" 
          borderWidth={1} 
          borderColor="#2D2D2D" 
          color="#FFF" 
        />
      </YStack>

      <YStack gap="$2">
        <Label color="#FFF">Muscle Group</Label>
        <Input 
          value={muscleGroup} 
          onChangeText={setMuscleGroup} 
          placeholder="e.g. chest, back, legs..."
          bg="#1E1E1E" 
          borderWidth={1} 
          borderColor="#2D2D2D" 
          color="#FFF" 
        />
      </YStack>

      <YStack gap="$2">
        <Label color="#FFF">Equipment</Label>
        <Input 
          value={equipment} 
          onChangeText={setEquipment} 
          placeholder="e.g. dumbbell, barbell..." 
          bg="#1E1E1E" 
          borderWidth={1} 
          borderColor="#2D2D2D" 
          color="#FFF" 
        />
      </YStack>

      <Button 
        mt="$4" 
        bg="#00D4AA" 
        onPress={handleSave} 
        disabled={loading}
      >
        <Text color="#121212" fontWeight="bold">
          {loading ? 'Saving...' : 'Save Exercise'}
        </Text>
      </Button>
    </YStack>
  );
}
