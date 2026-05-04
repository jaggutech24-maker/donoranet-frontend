import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
  delay?: number;
}

export function GlassCard({ children, className = '', hover = false, glow = false, onClick, delay = 0 }: GlassCardProps) {
  return (
    <motion.div
      className={`relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden
        ${hover ? 'cursor-pointer' : ''}
        ${glow ? 'shadow-lg shadow-red-900/20' : ''}
        ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      whileHover={hover ? { y: -3, boxShadow: '0 20px 40px rgba(229,9,20,0.15)' } : {}}
      onClick={onClick}
    >
      {glow && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-red-900/10 to-transparent pointer-events-none" />
      )}
      {children}
    </motion.div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'red' | 'emerald' | 'blue' | 'amber';
  delay?: number;
}

export function StatCard({ label, value, subValue, icon, trend, color = 'red', delay = 0 }: StatCardProps) {
  const colorMap = {
    red: { icon: 'text-red-400', border: 'border-red-500/20', glow: 'from-red-900/20', num: 'text-red-400' },
    emerald: { icon: 'text-emerald-400', border: 'border-emerald-500/20', glow: 'from-emerald-900/20', num: 'text-emerald-400' },
    blue: { icon: 'text-blue-400', border: 'border-blue-500/20', glow: 'from-blue-900/20', num: 'text-blue-400' },
    amber: { icon: 'text-amber-400', border: 'border-amber-500/20', glow: 'from-amber-900/20', num: 'text-amber-400' },
  }[color];

  return (
    <motion.div
      className={`relative p-5 rounded-2xl bg-white/5 backdrop-blur-xl border ${colorMap.border} overflow-hidden group`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -2, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${colorMap.glow} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      <div className="relative z-10">
        {icon && <div className={`${colorMap.icon} mb-3 opacity-80`}>{icon}</div>}
        <motion.div
          className={`text-3xl font-bold ${colorMap.num} mb-1`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: delay + 0.2 }}
        >
          {value}
        </motion.div>
        <div className="text-gray-400 text-sm font-medium">{label}</div>
        {subValue && (
          <div className={`text-xs mt-1.5 ${trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-gray-500'}`}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : ''} {subValue}
          </div>
        )}
      </div>
    </motion.div>
  );
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div>
        <h2 className="text-lg font-bold text-white">{title}</h2>
        {subtitle && <p className="text-gray-500 text-sm mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
