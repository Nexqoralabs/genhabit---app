import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className, glowColor }) => {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.01 }}
      className={cn(
        "relative overflow-hidden rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 p-6 shadow-2xl",
        className
      )}
    >
      {glowColor && (
        <div 
          className="absolute -top-24 -right-24 w-48 h-48 blur-[100px] opacity-20 bg-current pointer-events-none"
          style={{ color: glowColor }}
        />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  glow?: boolean;
}

export const GlowButton: React.FC<GlowButtonProps> = ({ 
  children, 
  className, 
  variant = 'primary', 
  glow = true,
  ...props 
}) => {
  const variants = {
    primary: "bg-brand-primary text-white hover:bg-brand-primary/90 shadow-[0_0_20px_-5px_rgba(139,92,246,0.5)]",
    secondary: "bg-white/10 text-white hover:bg-white/20 border border-white/10",
    ghost: "bg-transparent text-white/70 hover:text-white hover:bg-white/10"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "relative rounded-2xl px-6 py-3 font-semibold transition-all duration-300 active:scale-95 disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
};
