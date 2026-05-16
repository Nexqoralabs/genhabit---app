import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Flame, 
  Target, 
  Plus, 
  Calendar, 
  Activity, 
  BarChart3, 
  Settings, 
  User, 
  CheckCircle2, 
  Clock,
  ChevronRight,
  TrendingUp,
  Zap,
  X,
  LogOut,
  Trash2
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Habit, CheckIn } from './types';
import { cn } from './lib/utils';
import { GlassCard, GlowButton } from './components/ui/PremiumComponents';
import { ProgressRing } from './components/ui/ProgressRing';
import { StatsView } from './components/StatsView';
import { HabitService } from './services/habitService';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'stats' | 'profile'>('dashboard');
  const [activeCategory, setActiveCategory] = useState('All Habits');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🔥');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user) {
      const unsubscribe = HabitService.subscribeToHabits(user.uid, (data) => {
        setHabits(data);
      });
      return unsubscribe;
    } else {
      setHabits([]);
    }
  }, [user]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const addHabit = async () => {
    if (!newHabitTitle || !user) return;
    await HabitService.addHabit(user.uid, {
      title: newHabitTitle,
      icon: selectedEmoji,
      color: '#8B5CF6',
      frequency: 'daily',
      category: activeCategory === 'All Habits' ? 'General' : activeCategory,
    });
    setNewHabitTitle('');
    setShowAddModal(false);
  };

  const toggleHabit = (habit: Habit) => {
    if (!user) return;
    HabitService.toggleCompletion(user.uid, habit);
  };

  const deleteHabit = (habitId: string) => {
    if (!user) return;
    if (confirm("Delete this habit?")) {
      HabitService.deleteHabit(user.uid, habitId);
    }
  };

  const filteredHabits = habits.filter(h => 
    activeCategory === 'All Habits' || h.category === activeCategory
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <motion.div 
            key="dashboard"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {/* Daily Stats Card */}
            <motion.div variants={itemVariants} className="mb-8">
              <GlassCard className="flex items-center gap-6 py-8">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Flame className="w-5 h-5 text-brand-secondary" />
                    <span className="font-display font-bold text-2xl">
                      {habits.length > 0 ? `${Math.max(...habits.map(h => h.streak), 0)} Day Streak` : 'Start Your Journey'}
                    </span>
                  </div>
                  <p className="text-white/50 text-sm">
                    {habits.length > 0 ? "You're doing amazing! Keep going to reach your goal." : "Add your first habit to begin building your future."}
                  </p>
                </div>
                <ProgressRing progress={habits.length > 0 ? 0.3 : 0} size={84} strokeWidth={8} />
              </GlassCard>
            </motion.div>

            {/* Categories / Tabs */}
            <div className="flex gap-4 mb-8 overflow-x-auto no-scrollbar pb-2">
              {['All Habits', 'Fitness', 'Mind', 'Work', 'Study'].map((cat) => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-5 py-2.5 rounded-2xl whitespace-nowrap text-sm font-semibold transition-all backdrop-blur-lg border",
                    activeCategory === cat
                      ? "bg-brand-primary/20 border-brand-primary/30 text-brand-primary" 
                      : "bg-white/5 border-white/5 text-white/50"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredHabits.length === 0 ? (
              <motion.div variants={itemVariants} className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                <Target className="w-16 h-16 mb-4" />
                <h3 className="text-xl font-bold">No habits found</h3>
                <p className="text-sm">Click the + button to add one.</p>
              </motion.div>
            ) : (
              filteredHabits.map((habit) => {
                const today = new Date().toISOString().split('T')[0];
                const isCompleted = habit.lastCompletedAt?.startsWith(today);

                return (
                  <motion.div key={habit.id} variants={itemVariants} layout>
                    <GlassCard className="p-0 overflow-hidden" glowColor={habit.color}>
                      <div className="p-5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
                            style={{ backgroundColor: `${habit.color}20`, color: habit.color }}
                          >
                            {habit.icon}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg mb-1">{habit.title}</h3>
                            <div className="flex items-center gap-2">
                              <Zap className="w-3 h-3 text-white/40" />
                              <span className="text-xs text-white/40 font-mono font-bold tracking-wider">{habit.streak} DAY STREAK</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => deleteHabit(habit.id)}
                            className="p-3 rounded-xl hover:bg-red-500/10 text-white/10 hover:text-red-400 transition-all"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                          <motion.button 
                            whileTap={{ scale: 0.9 }}
                            onClick={() => toggleHabit(habit)}
                            className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-2xl",
                              isCompleted 
                                ? "bg-brand-accent/20 border border-brand-accent/50" 
                                : "bg-white/5 border border-white/10 hover:border-brand-accent/50 group"
                            )}
                          >
                            <CheckCircle2 className={cn(
                              "w-6 h-6 transition-colors",
                              isCompleted ? "text-brand-accent" : "text-white/20 group-hover:text-brand-accent"
                            )} />
                          </motion.button>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-white/5">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((habit.streak / 30) * 100, 100)}%` }}
                          className="h-full bg-gradient-to-r"
                          style={{ 
                            backgroundImage: `linear-gradient(to right, ${habit.color}40, ${habit.color})`,
                            boxShadow: `0 0 10px ${habit.color}40`
                          }}
                        />
                      </div>
                    </GlassCard>
                  </motion.div>
                );
              })
            )}

            <motion.button variants={itemVariants}
              onClick={() => setShowAddModal(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-6 rounded-3xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 hover:bg-white/5 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-brand-primary/20 transition-all">
                <Plus className="w-6 h-6 text-white/30 group-hover:text-brand-primary transition-all" />
              </div>
              <span className="text-white/40 font-semibold group-hover:text-white/60 transition-all">Add New habit</span>
            </motion.button>
          </motion.div>
        );
      case 'stats':
        return <StatsView habits={habits} />;
      case 'profile':
        return (
          <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <GlassCard className="text-center py-10">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary mx-auto mb-4 p-1">
                <img 
                  src={user?.photoURL || ''} 
                  onError={(e) => (e.currentTarget.src = `https://ui-avatars.com/api/?name=${user?.displayName}`)}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <h3 className="text-2xl font-display font-bold">{user?.displayName || 'Elite Member'}</h3>
              <p className="text-white/40 text-sm">{user?.email}</p>
            </GlassCard>
            
            <GlowButton variant="secondary" className="w-full justify-between flex items-center h-16 rounded-[2rem]" onClick={handleLogout}>
              <span className="flex items-center gap-3">
                <LogOut className="w-5 h-5 text-red-400" />
                Logout
              </span>
              <ChevronRight className="w-5 h-5 opacity-20" />
            </GlowButton>
          </motion.div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
            <Clock className="w-16 h-16 mb-4" />
            <h3 className="text-xl font-bold">Coming Soon</h3>
            <p className="text-sm">This feature is currently in design labs.</p>
          </div>
        );
    }
  };

  if (loading) return null;

  if (!user) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0D0D12] overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-primary opacity-20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-brand-secondary opacity-20 blur-[120px]" />
        
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-8 text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <div className="mb-8 inline-block p-4 rounded-[2.5rem] bg-gradient-to-tr from-brand-primary to-brand-secondary shadow-lg shadow-brand-primary/20">
              <Sparkles className="w-16 h-16 text-white" />
            </div>
            <h1 className="text-5xl font-display font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70">
              GenHabit
            </h1>
            <p className="text-white/60 text-lg max-w-sm mx-auto leading-relaxed">
              Design your future one habit at a time. Futuristic tracking for the modern human.
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="w-full max-w-xs space-y-4"
          >
            <GlowButton 
              className="w-full text-lg h-16 rounded-[2rem] flex items-center justify-center gap-3"
              onClick={handleLogin}
            >
              Sign in with Google
            </GlowButton>
            <div className="pt-8">
              <p className="text-[10px] uppercase tracking-[0.4em] text-white/30 font-semibold font-mono">
                Powered by Nexqora Labs
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D12] text-white pb-32 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-brand-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-brand-secondary/10 rounded-full blur-[100px]" />
      </div>

      <header className="px-6 pt-12 pb-6 flex items-center justify-between relative z-10 max-w-2xl mx-auto">
        <div>
          <h2 className="text-white/40 font-semibold text-xs tracking-[0.2em] uppercase mb-1">Welcome back, {user.displayName?.split(' ')[0]}</h2>
          <h1 className="text-3xl font-display font-bold">Today</h1>
        </div>
        <div className="relative" onClick={() => setActiveTab('profile')}>
          <div className="w-12 h-12 rounded-2xl overflow-hidden glass p-1 transition-transform hover:scale-110 cursor-pointer">
            <img src={user.photoURL || ''} className="w-full h-full rounded-xl object-cover" />
          </div>
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-brand-accent border-2 border-[#0D0D12] rounded-full" />
        </div>
      </header>

      <main className="px-6 relative z-10 max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>

      <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-50">
        <motion.button
          onClick={() => setShowAddModal(true)}
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          className="w-16 h-16 rounded-[2rem] bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-2xl shadow-brand-primary/40 text-white"
        >
          <Plus className="w-8 h-8" strokeWidth={3} />
        </motion.button>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => setShowAddModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm glass-dark rounded-[3rem] p-8 shadow-2xl border border-white/20"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-display font-bold">New Habit</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 rounded-full hover:bg-white/10">
                  <X className="w-6 h-6 text-white/50" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2 block">Habit Name</label>
                  <input 
                    autoFocus
                    value={newHabitTitle}
                    onChange={(e) => setNewHabitTitle(e.target.value)}
                    placeholder="e.g. Morning Run"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-primary transition-all"
                  />
                </div>

                <div className="flex gap-2">
                  {['🔥', '🧘', '💧', '📚', '⚡️'].map(emoji => (
                    <button 
                      key={emoji} 
                      onClick={() => setSelectedEmoji(emoji)}
                      className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all border",
                        selectedEmoji === emoji ? "bg-brand-primary/20 border-brand-primary/40 shadow-lg" : "bg-white/5 border-white/10"
                      )}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <GlowButton 
                  className="w-full py-5 rounded-[2rem]" 
                  onClick={addHabit}
                  disabled={!newHabitTitle}
                >
                  Create Habit
                </GlowButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-50">
        <div className="glass-dark rounded-[2.5rem] p-2 flex items-center justify-around shadow-2xl border border-white/10">
          {[
            { id: 'dashboard', icon: Sparkles },
            { id: 'calendar', icon: Calendar },
            { id: 'stats', icon: BarChart3 },
            { id: 'profile', icon: User }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className="relative p-4 rounded-2xl group transition-all"
              >
                {isActive && (
                  <motion.div 
                    layoutId="nav-glow"
                    className="absolute inset-0 bg-brand-primary/20 blur-xl rounded-full"
                  />
                )}
                <Icon className={cn(
                  "w-6 h-6 relative z-10 transition-all duration-300",
                  isActive ? "text-brand-primary scale-110" : "text-white/30 group-hover:text-white/60"
                )} />
                {isActive && (
                  <motion.div 
                    layoutId="nav-dot"
                    className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-brand-primary rounded-full shadow-[0_0_8px_rgba(139,92,246,0.8)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <footer className="mt-20 py-12 text-center relative z-10 border-t border-white/5">
        <div className="mb-4">
          <Sparkles className="w-6 h-6 text-white/10 mx-auto" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.4em] font-mono font-bold text-white/20">
          GenHabit Premium v1.0
        </p>
        <p className="text-xs text-white/30 mt-2 font-display">
          Powered by <span className="text-white/60">Nexqora Labs</span>
        </p>
      </footer>
    </div>
  );
}

