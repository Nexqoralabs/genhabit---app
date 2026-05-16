export interface CheckIn {
  id: string;
  date: string; // ISO date string
  completed: boolean;
}

export interface Habit {
  id: string;
  userId: string;
  title: string;
  icon: string;
  color: string;
  streak: number;
  bestStreak: number;
  frequency: 'daily' | 'weekly';
  category: string;
  lastCompletedAt?: string;
  createdAt: string;
}

export type Theme = 'dark' | 'light';
