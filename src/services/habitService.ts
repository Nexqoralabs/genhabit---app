import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy,
  updateDoc,
  serverTimestamp,
  addDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Habit, CheckIn } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: any, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw error;
}

export const HabitService = {
  subscribeToHabits: (userId: string, callback: (habits: Habit[]) => void) => {
    const path = `users/${userId}/habits`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const habits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Habit));
      callback(habits);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  },

  addHabit: async (userId: string, habitData: Omit<Habit, 'id' | 'userId' | 'streak' | 'bestStreak' | 'createdAt'>) => {
    const path = `users/${userId}/habits`;
    try {
      const habitRef = doc(collection(db, path));
      const newHabit: Habit = {
        ...habitData,
        id: habitRef.id,
        userId,
        streak: 0,
        bestStreak: 0,
        createdAt: new Date().toISOString()
      };
      await setDoc(habitRef, newHabit);
      return habitRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  updateHabit: async (userId: string, habitId: string, updates: Partial<Habit>) => {
    const path = `users/${userId}/habits/${habitId}`;
    try {
      await updateDoc(doc(db, path), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  deleteHabit: async (userId: string, habitId: string) => {
    const path = `users/${userId}/habits/${habitId}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  toggleCompletion: async (userId: string, habit: Habit) => {
    const today = new Date().toISOString().split('T')[0];
    const path = `users/${userId}/habits/${habit.id}`;
    const checkInsPath = `${path}/checkIns`;

    const isAlreadyCompletedToday = habit.lastCompletedAt && habit.lastCompletedAt.startsWith(today);

    try {
      if (isAlreadyCompletedToday) {
        // We don't handle un-completion yet to keep it simple, or we could delete the check-in
        return;
      }

      // Add check-in
      await addDoc(collection(db, checkInsPath), {
        date: new Date().toISOString(),
        completed: true
      });

      // Update streak
      const newStreak = habit.streak + 1;
      const newBestStreak = Math.max(newStreak, habit.bestStreak);

      await updateDoc(doc(db, path), {
        streak: newStreak,
        bestStreak: newBestStreak,
        lastCompletedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
};
