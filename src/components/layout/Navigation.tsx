import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  Activity, Bell, Map, LayoutDashboard, Heart, Building2,
  BarChart3, Zap, Menu, X, ChevronRight, Shield
} from 'lucide-react';
import { Page } from '../../store/appStore';
import { Notification } from '../../types';
import { LiveIndicator } from '../ui/LiveIndicator';

interface NavProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  unreadCount: number;
  notifications: Notification[];
  isEmergencyMode: boolean;
  onDeclareEmergency: () => void;
  onMarkRead: () => void;
}

const NAV_ITEMS = [
  { page: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
  { page: 'map' as Page, label: 'Live Map', icon: Map },
  { page: 'emergency' as Page, label: 'Emergency', icon: Zap },
  { page: 'donor' as Page, label: 'Donor Panel', icon: Heart },
  { page: 'hospital' as Page, label: 'Hospital', icon: Building2 },
  { page: 'admin' as Page, label: 'Analytics', icon: BarChart3 },
];

export function Navigation({
  currentPage, onNavigate, unreadCount, notifications, isEmergencyMode, onDeclareEmergency, onMarkRead
}: NavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleNav = (page: Page) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Emergency bar */}
      {isEmergencyMode && (
        <motion.div
          className="bg-red-600 text-white text-center py-2 text-sm font-bold tracking-wide z-50 relative"
          animate={{ opacity: [1, 0.8, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          🚨 EMERGENCY MODE ACTIVE — ALL UNITS ALERTED
        </motion.div>
      )}

      {/* Main Navigation */}
      <nav className="sticky top-0 z-40 bg-[#0B0B0F]/95 backdrop-blur-xl border-b border-white/8">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <motion.button
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => onNavigate('landing')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center shadow-lg shadow-red-900/50">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                {isEmergencyMode && (
                  <motion.span
                    className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#0B0B0F]"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                )}
              </div>
              <div className="hidden sm:block">
                <div className="text-white font-bold text-lg leading-none tracking-tight">DonoraNet</div>
                <div className="text-gray-500 text-xs mt-0.5">When Every Second Matters</div>
              </div>
            </motion.button>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map(({ page, label, icon: Icon }) => {
                const active = currentPage === page;
                return (
                  <motion.button
                    key={page}
                    onClick={() => handleNav(page)}
                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors duration-200
                      ${active
                        ? 'text-white bg-white/10 border border-white/15'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }
                      ${page === 'emergency' ? 'text-red-400 hover:text-red-300' : ''}
                    `}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                    {page === 'emergency' && isEmergencyMode && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full" />
                    )}
                    {active && (
                      <motion.div
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-red-500 rounded-full"
                        layoutId="navActive"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3">
              <LiveIndicator label="LIVE" color="red" size="sm" />

              {/* Emergency CTA */}
              <motion.button
                onClick={onDeclareEmergency}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600/20 border border-red-500/40 text-red-400 hover:bg-red-600/30 text-sm font-semibold transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={isEmergencyMode ? { borderColor: ['#ef444440', '#ef4444', '#ef444440'] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Zap className="w-4 h-4" />
                Emergency
              </motion.button>

              {/* Notifications */}
              <div className="relative">
                <motion.button
                  onClick={() => { setNotifOpen(!notifOpen); if (unreadCount > 0) onMarkRead(); }}
                  className="relative w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Bell className="w-4.5 h-4.5" />
                  {unreadCount > 0 && (
                    <motion.span
                      className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-red-500 rounded-full text-[10px] text-white font-bold flex items-center justify-center leading-none"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </motion.button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      className="absolute top-12 right-0 w-80 bg-[#14141A]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                        <span className="text-white font-bold text-sm">Notifications</span>
                        <button onClick={() => setNotifOpen(false)}><X className="w-4 h-4 text-gray-500" /></button>
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {notifications.map(n => (
                          <div key={n.id} className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors ${!n.isRead ? 'bg-red-900/10' : ''}`}>
                            <div className="text-sm font-semibold text-white">{n.title}</div>
                            <div className="text-xs text-gray-400 mt-0.5 leading-relaxed">{n.message}</div>
                            <div className="text-xs text-gray-600 mt-1">
                              {Math.round((Date.now() - n.timestamp.getTime()) / 60000)}m ago
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User avatar */}
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600/50 to-red-900/50 border border-red-500/30 flex items-center justify-center">
                <Shield className="w-4 h-4 text-red-400" />
              </div>

              {/* Mobile menu toggle */}
              <button
                className="lg:hidden w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className="lg:hidden bg-[#0B0B0F]/98 border-t border-white/10"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{ overflow: 'hidden' }}
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_ITEMS.map(({ page, label, icon: Icon }) => (
                  <button
                    key={page}
                    onClick={() => handleNav(page)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors
                      ${currentPage === page ? 'bg-white/10 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {label}
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-40" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
