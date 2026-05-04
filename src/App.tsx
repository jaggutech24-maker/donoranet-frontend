import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from './store/appStore';
import { Navigation } from './components/layout/Navigation';
import { LandingPage } from './components/pages/LandingPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { MapPage } from './components/pages/MapPage';
import { EmergencyPage } from './components/pages/EmergencyPage';
import { DonorPage } from './components/pages/DonorPage';
import { HospitalPage } from './components/pages/HospitalPage';
import { AdminPage } from './components/pages/AdminPage';

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.22, ease: 'easeOut' as const },
};

export default function App() {
  const {
    state,
    navigate,
    declareEmergency,
    markNotificationsRead,
    sendChatMessage,
    expandSearchRadius,
  } = useAppStore();

  const { currentPage, isEmergencyMode } = state;
  const isLanding = currentPage === 'landing';

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F5F5F5]">
      {/* Emergency mode global red pulse overlay */}
      {isEmergencyMode && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-0"
          animate={{ opacity: [0, 0.05, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          style={{ background: 'radial-gradient(ellipse at 50% 0%, #E50914 0%, transparent 60%)' }}
        />
      )}

      {/* Navigation — hidden on landing page */}
      {!isLanding && (
        <Navigation
          currentPage={currentPage}
          onNavigate={navigate}
          unreadCount={state.unreadCount}
          notifications={state.notifications}
          isEmergencyMode={isEmergencyMode}
          onDeclareEmergency={declareEmergency}
          onMarkRead={markNotificationsRead}
        />
      )}

      {/* Page area — offset for fixed nav */}
      <main className={!isLanding ? 'pt-16' : ''}>
        <AnimatePresence mode="wait">
          <motion.div key={currentPage} {...PAGE_TRANSITION}>

            {currentPage === 'landing' && (
              <LandingPage
                onNavigate={navigate}
                onDeclareEmergency={declareEmergency}
                livesSaved={state.analytics.livesSaved}
                availableDonors={state.analytics.availableDonors}
              />
            )}

            {currentPage === 'dashboard' && (
              <DashboardPage
                donors={state.donors}
                analytics={state.analytics}
                activeEmergency={state.activeEmergency}
                isEmergencyMode={isEmergencyMode}
                onNavigate={navigate}
                onDeclareEmergency={declareEmergency}
              />
            )}

            {currentPage === 'map' && (
              <MapPage
                donors={state.donors}
                onNavigate={navigate}
                onDeclareEmergency={declareEmergency}
                searchRadius={state.searchRadius}
              />
            )}

            {currentPage === 'emergency' && (
              <EmergencyPage
                activeEmergency={state.activeEmergency}
                chatMessages={state.chatMessages}
                isEmergencyMode={isEmergencyMode}
                onNavigate={navigate}
                onDeclareEmergency={declareEmergency}
                onSendMessage={sendChatMessage}
                searchRadius={state.searchRadius}
                isSearching={state.isSearching}
                onExpandRadius={expandSearchRadius}
              />
            )}

            {currentPage === 'donor' && (
              <DonorPage onNavigate={navigate} />
            )}

            {currentPage === 'hospital' && (
              <HospitalPage
                onNavigate={navigate}
                onDeclareEmergency={declareEmergency}
              />
            )}

            {currentPage === 'admin' && (
              <AdminPage
                analytics={state.analytics}
                donors={state.donors}
                onNavigate={navigate}
              />
            )}

          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
