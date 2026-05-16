import React from 'react';
import { motion } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { GlassCard } from './ui/PremiumComponents';
import { TrendingUp, Award, Zap, Target, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

const DATA = [
  { name: 'Mon', value: 4 },
  { name: 'Tue', value: 3 },
  { name: 'Wed', value: 5 },
  { name: 'Thu', value: 2 },
  { name: 'Fri', value: 6 },
  { name: 'Sat', value: 7 },
  { name: 'Sun', value: 5 },
];

const STREAK_DATA = [
  { day: 'M', active: true },
  { day: 'T', active: true },
  { day: 'W', active: false },
  { day: 'T', active: true },
  { day: 'F', active: true },
  { day: 'S', active: true },
  { day: 'S', active: true },
];

import { Habit } from '../types';

interface StatsViewProps {
  habits: Habit[];
}

export const StatsView: React.FC<StatsViewProps> = ({ habits }) => {
  const totalStreak = habits.reduce((acc, h) => acc + h.streak, 0);
  const bestStreak = habits.length > 0 ? Math.max(...habits.map(h => h.bestStreak)) : 0;
  const completionRate = habits.length > 0 ? Math.round((habits.filter(h => {
    const today = new Date().toISOString().split('T')[0];
    return h.lastCompletedAt?.startsWith(today);
  }).length / habits.length) * 100) : 0;

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
        <BarChart3 className="w-16 h-16 mb-4" />
        <h3 className="text-xl font-bold">No stats available</h3>
        <p className="text-sm">Complete habits to see your progress flow.</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-2 gap-4">
        <GlassCard className="p-4" glowColor="#8B5CF6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-brand-primary/20 text-brand-primary">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-white/50 text-xs font-bold uppercase tracking-wider">Completion</span>
          </div>
          <div className="text-2xl font-display font-bold">{completionRate}%</div>
          <p className="text-[10px] text-brand-accent mt-1">Today's progress</p>
        </GlassCard>

        <GlassCard className="p-4" glowColor="#EC4899">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-brand-secondary/20 text-brand-secondary">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-white/50 text-xs font-bold uppercase tracking-wider">Best Streak</span>
          </div>
          <div className="text-2xl font-display font-bold">{bestStreak} Days</div>
          <p className="text-[10px] text-white/30 mt-1">Personal record</p>
        </GlassCard>
      </div>

      <GlassCard className="h-64 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-lg">Activity Flow</h3>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-primary" />
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Completed</span>
          </div>
        </div>
        <div className="flex-1 w-full h-full -ml-8">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DATA}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(13, 13, 18, 0.8)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#8B5CF6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorValue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="font-bold text-lg mb-4">Weekly Rhythm</h3>
        <div className="flex justify-between items-center px-2">
          {STREAK_DATA.map((day, i) => (
            <div key={i} className="flex flex-col items-center gap-3">
              <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{day.day}</span>
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "w-8 h-8 rounded-xl flex items-center justify-center transition-all",
                  day.active 
                    ? "bg-gradient-to-tr from-brand-primary to-brand-secondary shadow-[0_0_15px_-5px_rgba(139,92,246,0.5)]" 
                    : "bg-white/5 border border-white/5"
                )}
              >
                {day.active && <Zap className="w-4 h-4 text-white" />}
              </motion.div>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="flex items-center gap-4 p-4 rounded-3xl bg-brand-primary/10 border border-brand-primary/20">
        <div className="w-12 h-12 rounded-2xl bg-brand-primary flex items-center justify-center">
          <Target className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-sm">Next Milestone</h4>
          <p className="text-xs text-white/50">30 days of meditation</p>
        </div>
        <div className="text-brand-primary font-bold">5 Days Left</div>
      </div>
    </motion.div>
  );
};
