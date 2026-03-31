import React, { useEffect, useState } from 'react';
import { maxReferralNotificationStore, MaxReferralAlert } from '@/lib/maxReferralNotificationStore';
import { X, AlertTriangle, CheckCircle } from 'lucide-react';

export interface MaxReferralNotificationBannerProps {
  position?: 'top' | 'bottom';
  autoHideDuration?: number; // milliseconds
  onlyShowUnread?: boolean;
}

/**
 * MaxReferralNotificationBanner Component
 * Displays real-time notifications when influencers reach max referral thresholds
 */
export const MaxReferralNotificationBanner: React.FC<MaxReferralNotificationBannerProps> = ({
  position = 'top',
  autoHideDuration = 8000,
  onlyShowUnread = true,
}) => {
  const [alerts, setAlerts] = useState<MaxReferralAlert[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Get initial alerts
    const initialAlerts = onlyShowUnread
      ? maxReferralNotificationStore.getUnreadAlerts()
      : maxReferralNotificationStore.getActiveAlerts();
    setAlerts(initialAlerts);

    // Listen for new alerts
    const handleNewAlert = (event: any) => {
      const newAlert = event.detail as MaxReferralAlert;
      setAlerts(prev => [newAlert, ...prev]);

      // Auto-hide after duration
      if (autoHideDuration > 0) {
        setTimeout(() => {
          handleDismiss(newAlert.id);
        }, autoHideDuration);
      }
    };

    // Listen for alert updates
    const handleAlertsUpdate = () => {
      const updated = onlyShowUnread
        ? maxReferralNotificationStore.getUnreadAlerts()
        : maxReferralNotificationStore.getActiveAlerts();
      setAlerts(updated);
    };

    window.addEventListener('maxReferralAlertTriggered', handleNewAlert);
    window.addEventListener('maxReferralAlertsUpdated', handleAlertsUpdate);

    return () => {
      window.removeEventListener('maxReferralAlertTriggered', handleNewAlert);
      window.removeEventListener('maxReferralAlertsUpdated', handleAlertsUpdate);
    };
  }, [autoHideDuration, onlyShowUnread]);

  const handleDismiss = (alertId: string) => {
    setDismissedAlerts(prev => new Set(prev).add(alertId));
    maxReferralNotificationStore.markAsRead(alertId);
  };

  const handleAcknowledge = (alertId: string) => {
    maxReferralNotificationStore.acknowledgeAlert(alertId);
    handleDismiss(alertId);
  };

  const visibleAlerts = alerts.filter(a => !dismissedAlerts.has(a.id));

  if (visibleAlerts.length === 0) {
    return null;
  }

  return (
    <div
      className={`fixed ${position === 'top' ? 'top-4' : 'bottom-4'} left-4 right-4 z-50 space-y-2 max-w-md`}
    >
      {visibleAlerts.map(alert => (
        <div
          key={alert.id}
          className="bg-red-50 border-l-4 border-red-500 rounded-lg shadow-lg overflow-hidden animate-slideIn"
        >
          <div className="px-4 py-3 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-red-800 text-sm">
                Max Referral Reached! 🎯
              </h3>
              <p className="text-red-700 text-sm mt-1">
                <span className="font-medium">{alert.influencerName}</span> has reached the maximum
                referrals ({alert.currentReferrals}/{alert.maxReferrals}) for{' '}
                <span className="font-medium">{alert.serviceName}</span>
              </p>
              <p className="text-red-600 text-xs mt-2 opacity-75">
                {new Date(alert.timestamp).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => handleDismiss(alert.id)}
              className="flex-shrink-0 text-red-600 hover:text-red-800 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * MaxReferralAlertCenter Component
 * Shows a list of all max referral alerts
 */
export interface MaxReferralAlertCenterProps {
  displayArchived?: boolean;
  limit?: number;
}

export const MaxReferralAlertCenter: React.FC<MaxReferralAlertCenterProps> = ({
  displayArchived = false,
  limit = 20,
}) => {
  const [alerts, setAlerts] = useState<MaxReferralAlert[]>([]);

  useEffect(() => {
    // Get alerts
    let allAlerts = maxReferralNotificationStore.getAllAlerts();
    if (!displayArchived) {
      allAlerts = allAlerts.filter(a => a.status !== 'archived');
    }
    setAlerts(allAlerts.slice(0, limit));

    // Listen for updates
    const handleUpdate = () => {
      let updated = maxReferralNotificationStore.getAllAlerts();
      if (!displayArchived) {
        updated = updated.filter(a => a.status !== 'archived');
      }
      setAlerts(updated.slice(0, limit));
    };

    window.addEventListener('maxReferralAlertTriggered', handleUpdate);
    window.addEventListener('maxReferralAlertsUpdated', handleUpdate);

    return () => {
      window.removeEventListener('maxReferralAlertTriggered', handleUpdate);
      window.removeEventListener('maxReferralAlertsUpdated', handleUpdate);
    };
  }, [displayArchived, limit]);

  const handleMarkAsRead = (alertId: string) => {
    maxReferralNotificationStore.markAsRead(alertId);
  };

  const handleAcknowledge = (alertId: string) => {
    maxReferralNotificationStore.acknowledgeAlert(alertId);
  };

  const handleArchive = (alertId: string) => {
    maxReferralNotificationStore.archiveAlert(alertId);
  };

  const unreadCount = alerts.filter(a => !a.isRead).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Max Referral Alerts</h2>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {unreadCount} Unread
          </span>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2 opacity-50" />
          <p className="text-gray-600">No alerts to display</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map(alert => (
            <div
              key={alert.id}
              className={`border rounded-lg p-4 ${
                alert.isRead
                  ? 'bg-gray-50 border-gray-200'
                  : 'bg-red-50 border-red-300 shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    alert.isRead ? 'text-gray-500' : 'text-red-600'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-semibold ${alert.isRead ? 'text-gray-700' : 'text-red-800'}`}>
                      {alert.influencerName} - {alert.serviceName}
                    </h3>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        alert.status === 'active'
                          ? 'bg-red-200 text-red-800'
                          : alert.status === 'acknowledged'
                            ? 'bg-yellow-200 text-yellow-800'
                            : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      {alert.status}
                    </span>
                  </div>
                  <p
                    className={`text-sm mt-1 ${alert.isRead ? 'text-gray-600' : 'text-red-700'}`}
                  >
                    Referrals: <span className="font-semibold">{alert.currentReferrals}</span> /{' '}
                    <span className="font-semibold">{alert.maxReferrals}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!alert.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(alert.id)}
                      className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                    >
                      Mark Read
                    </button>
                  )}
                  {alert.status === 'active' && (
                    <button
                      onClick={() => handleAcknowledge(alert.id)}
                      className="text-xs px-2 py-1 rounded bg-blue-200 text-blue-700 hover:bg-blue-300 transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}
                  {alert.status !== 'archived' && (
                    <button
                      onClick={() => handleArchive(alert.id)}
                      className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                    >
                      Archive
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Export hook for accessing alerts in components
export const useMaxReferralAlerts = () => {
  const [alerts, setAlerts] = useState<MaxReferralAlert[]>([]);

  useEffect(() => {
    const updateAlerts = () => {
      setAlerts(maxReferralNotificationStore.getActiveAlerts());
    };

    updateAlerts();

    const handleUpdate = () => updateAlerts();
    window.addEventListener('maxReferralAlertTriggered', handleUpdate);
    window.addEventListener('maxReferralAlertsUpdated', handleUpdate);

    return () => {
      window.removeEventListener('maxReferralAlertTriggered', handleUpdate);
      window.removeEventListener('maxReferralAlertsUpdated', handleUpdate);
    };
  }, []);

  return {
    alerts,
    unreadCount: alerts.filter(a => !a.isRead).length,
    markAsRead: maxReferralNotificationStore.markAsRead,
    acknowledge: maxReferralNotificationStore.acknowledgeAlert,
    archive: maxReferralNotificationStore.archiveAlert,
  };
};
