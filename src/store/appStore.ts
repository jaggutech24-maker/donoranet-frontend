import { useState, useCallback } from 'react';
import { Donor, EmergencyRequest, Notification, ChatMessage } from '../types';
import { MOCK_DONORS, MOCK_EMERGENCY, MOCK_NOTIFICATIONS, MOCK_CHAT, MOCK_ANALYTICS } from '../data/mockData';

export type Page = 'landing' | 'dashboard' | 'map' | 'emergency' | 'donor' | 'hospital' | 'admin';

export interface AppState {
  currentPage: Page;
  isEmergencyMode: boolean;
  selectedDonor: Donor | null;
  activeEmergency: EmergencyRequest | null;
  notifications: Notification[];
  unreadCount: number;
  chatMessages: ChatMessage[];
  donors: Donor[];
  analytics: typeof MOCK_ANALYTICS;
  searchRadius: number;
  isSearching: boolean;
  userRole: 'DONOR' | 'HOSPITAL' | 'ADMIN';
}

// Singleton state for cross-component sharing via callbacks
let globalState: AppState = {
  currentPage: 'landing',
  isEmergencyMode: false,
  selectedDonor: null,
  activeEmergency: null,
  notifications: MOCK_NOTIFICATIONS,
  unreadCount: MOCK_NOTIFICATIONS.filter(n => !n.isRead).length,
  chatMessages: MOCK_CHAT,
  donors: MOCK_DONORS,
  analytics: MOCK_ANALYTICS,
  searchRadius: 5,
  isSearching: false,
  userRole: 'HOSPITAL',
};

export function useAppStore() {
  const [state, setState] = useState<AppState>(globalState);

  const updateState = useCallback((updates: Partial<AppState>) => {
    globalState = { ...globalState, ...updates };
    setState({ ...globalState });
  }, []);

  const navigate = useCallback((page: Page) => {
    updateState({ currentPage: page });
  }, [updateState]);

  const declareEmergency = useCallback(() => {
    updateState({
      isEmergencyMode: true,
      activeEmergency: MOCK_EMERGENCY,
      currentPage: 'emergency',
    });
  }, [updateState]);

  const resolveEmergency = useCallback(() => {
    updateState({
      isEmergencyMode: false,
      activeEmergency: null,
    });
  }, [updateState]);

  const markNotificationsRead = useCallback(() => {
    const updated = state.notifications.map(n => ({ ...n, isRead: true }));
    updateState({ notifications: updated, unreadCount: 0 });
  }, [state.notifications, updateState]);

  const sendChatMessage = useCallback((message: string, senderRole: 'DONOR' | 'HOSPITAL' | 'ADMIN') => {
    const newMsg: ChatMessage = {
      id: `c${Date.now()}`,
      senderId: senderRole === 'HOSPITAL' ? 'h1' : 'd1',
      senderName: senderRole === 'HOSPITAL' ? 'Manhattan General' : 'Marcus Reeves',
      senderRole,
      message,
      timestamp: new Date(),
      type: 'TEXT',
    };
    updateState({ chatMessages: [...state.chatMessages, newMsg] });
  }, [state.chatMessages, updateState]);

  const triggerSearch = useCallback(() => {
    updateState({ isSearching: true, searchRadius: 5 });
    setTimeout(() => updateState({ searchRadius: 10, isSearching: false, activeEmergency: MOCK_EMERGENCY, currentPage: 'emergency' }), 2500);
  }, [updateState]);

  const expandSearchRadius = useCallback(() => {
    const next = state.searchRadius < 20 ? state.searchRadius + 5 : state.searchRadius;
    updateState({ searchRadius: next });
  }, [state.searchRadius, updateState]);

  return {
    state,
    navigate,
    declareEmergency,
    resolveEmergency,
    markNotificationsRead,
    sendChatMessage,
    triggerSearch,
    expandSearchRadius,
    updateState,
  };
}
