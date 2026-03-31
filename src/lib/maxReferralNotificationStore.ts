// Max Referral Notification Store
// Tracks when influencers reach maximum referrals for each service

import { getDataSyncEmitter } from './dataSync';

export interface MaxReferralAlert {
  id: string;
  influencerId: number;
  influencerName: string;
  serviceId: string;
  serviceName: string;
  maxReferrals: number;
  currentReferrals: number;
  timestamp: string;
  isRead: boolean;
  status: 'active' | 'acknowledged' | 'archived';
}

const STORAGE_KEY = 'pitch_powerhouse_max_referral_alerts';

// In-memory store for alerts
let alerts: MaxReferralAlert[] = [];

// Load alerts from localStorage
const loadFromStorage = () => {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      alerts = JSON.parse(stored);
      console.log('📢 Loaded', alerts.length, 'max referral alerts from localStorage');
    }
  } catch (error) {
    console.error('Error loading max referral alerts:', error);
    alerts = [];
  }
};

// Save alerts to localStorage
const saveToStorage = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
  } catch (error) {
    console.error('Error saving max referral alerts:', error);
  }
};

// Initialize on module load
loadFromStorage();

export const maxReferralNotificationStore = {
  /**
   * Create a new max referral alert
   */
  createAlert(alertData: Omit<MaxReferralAlert, 'id' | 'timestamp' | 'isRead' | 'status'>): MaxReferralAlert {
    const alert: MaxReferralAlert = {
      ...alertData,
      id: `ALERT-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      timestamp: new Date().toISOString(),
      isRead: false,
      status: 'active',
    };

    // Check if similar alert already exists for this influencer-service combo
    const existingAlert = alerts.find(
      a =>
        a.influencerId === alert.influencerId &&
        a.serviceId === alert.serviceId &&
        a.status === 'active'
    );

    if (!existingAlert) {
      alerts.push(alert);
      saveToStorage();

      // Emit notification event
      window.dispatchEvent(
        new CustomEvent('maxReferralAlertTriggered', {
          detail: alert,
        })
      );

      // Also emit via data sync
      getDataSyncEmitter().emit('maxReferralAlerts', alert);

      console.log(`🔔 MAX REFERRAL ALERT: ${alert.influencerName} reached max (${alert.currentReferrals}/${alert.maxReferrals}) for ${alert.serviceName}`);
    }

    return alert;
  },

  /**
   * Get all active alerts
   */
  getActiveAlerts(): MaxReferralAlert[] {
    return alerts.filter(a => a.status === 'active');
  },

  /**
   * Get unread alerts
   */
  getUnreadAlerts(): MaxReferralAlert[] {
    return alerts.filter(a => a.status === 'active' && !a.isRead);
  },

  /**
   * Get alerts for specific influencer
   */
  getInfluencerAlerts(influencerId: number): MaxReferralAlert[] {
    return alerts.filter(a => a.influencerId === influencerId && a.status === 'active');
  },

  /**
   * Get alerts for specific service
   */
  getServiceAlerts(serviceId: string): MaxReferralAlert[] {
    return alerts.filter(a => a.serviceId === serviceId && a.status === 'active');
  },

  /**
   * Mark alert as read
   */
  markAsRead(alertId: string): void {
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.isRead = true;
      saveToStorage();
      getDataSyncEmitter().emit('maxReferralAlerts', alerts);
    }
  },

  /**
   * Mark all alerts as read
   */
  markAllAsRead(): void {
    alerts.forEach(a => {
      a.isRead = true;
    });
    saveToStorage();
    getDataSyncEmitter().emit('maxReferralAlerts', alerts);
  },

  /**
   * Acknowledge an alert (still keep it visible but mark as handled)
   */
  acknowledgeAlert(alertId: string): void {
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.status = 'acknowledged';
      alert.isRead = true;
      saveToStorage();
      getDataSyncEmitter().emit('maxReferralAlerts', alerts);
      console.log('✅ Alert acknowledged:', alertId);
    }
  },

  /**
   * Archive an alert
   */
  archiveAlert(alertId: string): void {
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.status = 'archived';
      saveToStorage();
      getDataSyncEmitter().emit('maxReferralAlerts', alerts);
      console.log('📁 Alert archived:', alertId);
    }
  },

  /**
   * Delete an alert
   */
  deleteAlert(alertId: string): void {
    alerts = alerts.filter(a => a.id !== alertId);
    saveToStorage();
    getDataSyncEmitter().emit('maxReferralAlerts', alerts);
  },

  /**
   * Get all alerts (including archived)
   */
  getAllAlerts(): MaxReferralAlert[] {
    return [...alerts];
  },

  /**
   * Clear old alerts (older than X days)
   */
  clearOldAlerts(daysOld: number = 30): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const originalLength = alerts.length;
    alerts = alerts.filter(a => new Date(a.timestamp) > cutoffDate || a.status !== 'archived');

    if (originalLength !== alerts.length) {
      saveToStorage();
      console.log(`🗑️ Cleared ${originalLength - alerts.length} old alerts`);
    }
  },

  /**
   * Reset all alerts (for testing)
   */
  resetAlerts(): void {
    alerts = [];
    saveToStorage();
    console.log('✨ All max referral alerts cleared');
  },
};
