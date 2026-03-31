import React, { useState, useEffect } from 'react';
import { services, Service } from '@/lib/services';
import { servicesStore } from '@/lib/servicesStore';
import { AlertTriangle, Save, Settings } from 'lucide-react';

/**
 * MaxReferralSettingsAdmin Component
 * Allows admin to set min and max referral thresholds for each service
 */
export const MaxReferralSettingsAdmin: React.FC = () => {
  const [serviceSettings, setServiceSettings] = useState<
    Array<Service & { minReferrals: number; maxReferrals: number }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    // Load current settings
    const settings = services.map(service => ({
      ...service,
      minReferrals: service.minReferrals || 0,
      maxReferrals: service.maxReferrals || 100,
    }));
    setServiceSettings(settings);
    setLoading(false);
  }, []);

  const handleMinReferralsChange = (serviceId: string, value: number) => {
    setServiceSettings(prev =>
      prev.map(s =>
        s.id === serviceId
          ? {
              ...s,
              minReferrals: Math.max(0, value),
            }
          : s
      )
    );
  };

  const handleMaxReferralsChange = (serviceId: string, value: number) => {
    setServiceSettings(prev =>
      prev.map(s =>
        s.id === serviceId
          ? {
              ...s,
              maxReferrals: Math.max(0, value),
            }
          : s
      )
    );
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      // Update services with new min/max values
      for (const setting of serviceSettings) {
        const originalService = services.find(s => s.id === setting.id);
        if (originalService) {
          // Update the service object (in a real app, this would call an API)
          const updatedService: Service = {
            ...originalService,
            minReferrals: setting.minReferrals,
            maxReferrals: setting.maxReferrals,
          };

          // Dispatch event to update store
          window.dispatchEvent(
            new CustomEvent('serviceSettingsUpdated', {
              detail: updatedService,
            })
          );
        }
      }

      setMessage({
        type: 'success',
        text: '✅ Max referral settings saved successfully!',
      });

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({
        type: 'error',
        text: '❌ Error saving settings. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
        <Settings className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-blue-900">Referral Limit Configuration</h3>
          <p className="text-blue-800 text-sm mt-1">
            Set minimum and maximum referral thresholds for each service. When an influencer reaches
            the maximum, a notification will be triggered.
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b-2 border-gray-300">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Service Name</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Min Referrals</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Max Referrals</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Range</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody>
            {serviceSettings.map(service => (
              <tr key={service.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-900">{service.name}</p>
                    <p className="text-xs text-gray-500">{service.id}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min="0"
                    value={service.minReferrals}
                    onChange={e => handleMinReferralsChange(service.id, parseInt(e.target.value) || 0)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min="0"
                    value={service.maxReferrals}
                    onChange={e => handleMaxReferralsChange(service.id, parseInt(e.target.value) || 100)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-gray-700">
                    {service.minReferrals} - {service.maxReferrals}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {service.maxReferrals > 0 ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
                      ✓ Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                      ⊘ Disabled
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={handleSaveSettings}
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
      >
        <Save className="w-4 h-4" />
        {saving ? 'Saving...' : 'Save Settings'}
      </button>

      {/* Summary Section */}
      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4">Configuration Summary</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">Services with limits:</p>
            <p className="text-2xl font-bold text-blue-600">
              {serviceSettings.filter(s => s.maxReferrals > 0).length}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Highest max referrals:</p>
            <p className="text-2xl font-bold text-blue-600">
              {Math.max(...serviceSettings.map(s => s.maxReferrals))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * MaxReferralDashboard Component
 * Shows current referral status for all influencers across services
 */
export interface MaxReferralDashboardProps {
  compact?: boolean;
}

export const MaxReferralDashboard: React.FC<MaxReferralDashboardProps> = ({ compact = false }) => {
  const [stats, setStats] = useState<any[]>([]);

  useEffect(() => {
    // Load stats from checker service
    const { maxReferralCheckerService } = require('@/lib/maxReferralCheckerService');
    const approaching = maxReferralCheckerService.getApproachingMaxSummary();
    setStats(approaching);
  }, []);

  if (stats.length === 0) {
    return (
      <div className="text-center py-8 bg-gray-50 rounded-lg">
        <p className="text-gray-600">No influencers approaching max referrals</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Referral Status Summary</h2>
      {stats.map(stat => (
        <div key={stat.influencerId} className="border rounded-lg p-4">
          <h3 className="font-semibold text-gray-900">{stat.influencerName}</h3>
          <div className="mt-3 space-y-2">
            {stat.services.map((service: any) => {
              const percentageUsed = (service.current / service.max) * 100;
              const isAtMax = service.current >= service.max;

              return (
                <div key={service.serviceName} className="flex items-center gap-3">
                  <div className="flex-1">
                    <p className="text-sm text-gray-700">{service.serviceName}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className={`h-2 rounded-full ${isAtMax ? 'bg-red-600' : 'bg-yellow-500'}`}
                        style={{ width: `${Math.min(percentageUsed, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                    {service.current}/{service.max}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
