import { create } from 'zustand';
import type { Alert } from '@/shared/types/market';

interface AlertState {
  alerts: Alert[];
  addAlert: (alert: Alert) => void;
  removeAlert: (id: string) => void;
  triggerAlert: (id: string) => void;
}

function loadAlerts(): Alert[] {
  try {
    const data = localStorage.getItem('tv-alerts');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveAlerts(alerts: Alert[]) {
  localStorage.setItem('tv-alerts', JSON.stringify(alerts));
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: loadAlerts(),

  addAlert: (alert) =>
    set((s) => {
      const alerts = [...s.alerts, alert];
      saveAlerts(alerts);
      return { alerts };
    }),

  removeAlert: (id) =>
    set((s) => {
      const alerts = s.alerts.filter((a) => a.id !== id);
      saveAlerts(alerts);
      return { alerts };
    }),

  triggerAlert: (id) =>
    set((s) => {
      const alerts = s.alerts.map((a) => (a.id === id ? { ...a, triggered: true } : a));
      saveAlerts(alerts);
      return { alerts };
    }),
}));
