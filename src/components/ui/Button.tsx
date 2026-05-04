import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'danger' | 'ghost' | 'outline' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  pulse?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  children, variant = 'primary', size = 'md', onClick, disabled, className = '', pulse, icon, fullWidth,
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-lg shadow-red-900/40 focus:ring-red-500',
    danger: 'bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white shadow-lg shadow-red-950/60 focus:ring-red-600 border border-red-600/50',
    ghost: 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 focus:ring-white/20',
    outline: 'bg-transparent border-2 border-red-500/50 hover:border-red-500 text-red-400 hover:text-red-300 hover:bg-red-500/10 focus:ring-red-500',
    success: 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-lg shadow-emerald-900/40 focus:ring-emerald-500',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-base px-6 py-3',
    xl: 'text-lg px-8 py-4',
  };

  return (
    <motion.button
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${pulse ? 'animate-pulse-glow' : ''} ${className}`}
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.02, y: -1 } : {}}
      whileTap={!disabled ? { scale: 0.97, y: 0 } : {}}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </motion.button>
  );
}

interface PulseButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function PulseButton({ children, onClick, className = '' }: PulseButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      className={`relative inline-flex items-center justify-center gap-3 px-10 py-5 text-xl font-bold text-white rounded-2xl bg-gradient-to-r from-red-600 to-red-800 overflow-hidden group ${className}`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
    >
      {/* Heartbeat pulse rings */}
      <span className="absolute inset-0 rounded-2xl bg-red-600 opacity-0 group-hover:opacity-20 transition-opacity" />
      <motion.span
        className="absolute inset-0 rounded-2xl border-2 border-red-500"
        animate={{ scale: [1, 1.15, 1], opacity: [0.8, 0, 0.8] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
      />
      <motion.span
        className="absolute inset-0 rounded-2xl border-2 border-red-400"
        animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.3 }}
      />
      <span className="relative z-10 flex items-center gap-3">{children}</span>
    </motion.button>
  );
}
