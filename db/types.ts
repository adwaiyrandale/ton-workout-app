export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  isCustom: boolean;
}

export interface Template {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface TemplateExercise {
  templateId: string;
  exerciseId: string;
  targetSets: number;
  targetReps: number;
  targetWeight: number | null;
  order: number;
}

export interface Workout {
  id: string;
  date: number;
  notes: string | null;
  duration: number;
  templateId: string | null;
}

export interface WorkoutExercise {
  id: string;
  workoutId: string;
  exerciseId: string;
  order: number;
}

export interface WorkoutSet {
  id: string;
  workoutExerciseId: string;
  weight: number;
  reps: number;
  rpe: number | null;
  isCompleted: boolean;
  timestamp: number;
}
