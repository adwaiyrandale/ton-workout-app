import { SQLiteDatabase } from 'expo-sqlite';

export async function initDb(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      muscleGroup TEXT NOT NULL,
      equipment TEXT NOT NULL,
      isCustom INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS template_exercises (
      templateId TEXT NOT NULL,
      exerciseId TEXT NOT NULL,
      targetSets INTEGER NOT NULL,
      targetReps INTEGER NOT NULL,
      targetWeight REAL,
      "order" INTEGER NOT NULL,
      FOREIGN KEY (templateId) REFERENCES templates (id) ON DELETE CASCADE,
      FOREIGN KEY (exerciseId) REFERENCES exercises (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id TEXT PRIMARY KEY NOT NULL,
      date INTEGER NOT NULL,
      notes TEXT,
      duration INTEGER NOT NULL,
      templateId TEXT,
      FOREIGN KEY (templateId) REFERENCES templates (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS workout_exercises (
      id TEXT PRIMARY KEY NOT NULL,
      workoutId TEXT NOT NULL,
      exerciseId TEXT NOT NULL,
      "order" INTEGER NOT NULL,
      FOREIGN KEY (workoutId) REFERENCES workouts (id) ON DELETE CASCADE,
      FOREIGN KEY (exerciseId) REFERENCES exercises (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workout_sets (
      id TEXT PRIMARY KEY NOT NULL,
      workoutExerciseId TEXT NOT NULL,
      weight REAL NOT NULL,
      reps INTEGER NOT NULL,
      rpe INTEGER,
      isCompleted INTEGER DEFAULT 0,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (workoutExerciseId) REFERENCES workout_exercises (id) ON DELETE CASCADE
    );
  `);

  const countResult = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM exercises');
  if (countResult && countResult.count === 0) {
    const defaultExercises = [
      { id: '1', name: 'Bench Press (Barbell)', muscleGroup: 'chest', equipment: 'barbell' },
      { id: '2', name: 'Incline Bench Press (Dumbbell)', muscleGroup: 'chest', equipment: 'dumbbell' },
      { id: '3', name: 'Squat (Barbell)', muscleGroup: 'legs', equipment: 'barbell' },
      { id: '4', name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine' },
      { id: '5', name: 'Deadlift (Barbell)', muscleGroup: 'back', equipment: 'barbell' },
      { id: '6', name: 'Pull Up', muscleGroup: 'back', equipment: 'bodyweight' },
      { id: '7', name: 'Overhead Press (Dumbbell)', muscleGroup: 'shoulders', equipment: 'dumbbell' },
      { id: '8', name: 'Lateral Raise (Dumbbell)', muscleGroup: 'shoulders', equipment: 'dumbbell' },
      { id: '9', name: 'Bicep Curl (Dumbbell)', muscleGroup: 'arms', equipment: 'dumbbell' },
      { id: '10', name: 'Tricep Extension (Cable)', muscleGroup: 'arms', equipment: 'cable' },
    ];
    
    const statement = await db.prepareAsync(
      'INSERT INTO exercises (id, name, muscleGroup, equipment, isCustom) VALUES ($id, $name, $muscleGroup, $equipment, 0)'
    );
    try {
      for (const ex of defaultExercises) {
        await statement.executeAsync({
          $id: ex.id,
          $name: ex.name,
          $muscleGroup: ex.muscleGroup,
          $equipment: ex.equipment
        });
      }
    } finally {
      await statement.finalizeAsync();
    }
  }
}
