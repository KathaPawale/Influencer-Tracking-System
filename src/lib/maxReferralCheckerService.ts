// Max Referral Checker Service
// Monitors orders and checks if influencers reach max referral thresholds

import { commissionService } from './commissionService';
import { services } from './services';
import { maxReferralNotificationStore } from './maxReferralNotificationStore';
import { influencersData } from './influencerStore';

export const maxReferralCheckerService = {
  /**
   * Check if an influencer has reached max referrals for a service
   * Called after each order is created
   */
  checkMaxReferralThreshold(influencerId: number, serviceId: string): boolean {
    const service = services.find(s => s.id === serviceId);
    const influencer = influencersData.find(i => i.id === influencerId);

    if (!service || !influencer) {
      console.log('❌ Service or influencer not found');
      return false;
    }

    // Check if service has a max referral limit set
    if (service.maxReferrals === undefined || service.maxReferrals === 0) {
      console.log(`⏭️ No max referral limit set for ${service.name}`);
      return false;
    }

    // Get current referral count for this influencer-service combo
    const currentReferrals = this.getServiceReferralCount(influencerId, serviceId);

    console.log(
      `📊 Referral check: ${influencer.name} - ${service.name}: ${currentReferrals}/${service.maxReferrals}`
    );

    // Check if max referral is reached or exceeded
    if (currentReferrals >= service.maxReferrals) {
      console.log(
        `🚨 MAX REFERRAL THRESHOLD REACHED! ${influencer.name} has ${currentReferrals} referrals for ${service.name} (max: ${service.maxReferrals})`
      );

      // Create notification alert
      maxReferralNotificationStore.createAlert({
        influencerId,
        influencerName: influencer.name,
        serviceId,
        serviceName: service.name,
        maxReferrals: service.maxReferrals,
        currentReferrals,
      });

      return true;
    }

    // Check if approaching max (within 80% threshold)
    const percentageUsed = (currentReferrals / service.maxReferrals) * 100;
    if (percentageUsed >= 80 && percentageUsed < 100) {
      console.log(
        `⚠️ WARNING: ${influencer.name} is approaching max for ${service.name} (${percentageUsed.toFixed(1)}% used)`
      );
      // Optionally create a "warning" level notification here if needed
      // This can be shown as a different type of alert
    }

    return false;
  },

  /**
   * Get referral count for a specific influencer-service combination
   * Counts unique customers for this specific service
   */
  getServiceReferralCount(influencerId: number, serviceId: string): number {
    const commissions = commissionService.getAllCommissions();

    const uniqueCustomers = new Set(
      commissions
        .filter(c => c.influencerId === influencerId && c.serviceId === serviceId)
        .map(c => c.customerId)
    );

    return uniqueCustomers.size;
  },

  /**
   * Get referral limits for all services
   */
  getServiceReferralLimits(): Array<{
    serviceId: string;
    serviceName: string;
    minReferrals: number;
    maxReferrals: number;
  }> {
    return services
      .filter(s => s.minReferrals !== undefined || s.maxReferrals !== undefined)
      .map(s => ({
        serviceId: s.id,
        serviceName: s.name,
        minReferrals: s.minReferrals || 0,
        maxReferrals: s.maxReferrals || Infinity,
      }));
  },

  /**
   * Get all referral status for an influencer
   */
  getInfluencerReferralStatus(
    influencerId: number
  ): Array<{
    serviceId: string;
    serviceName: string;
    current: number;
    min?: number;
    max?: number;
    percentageUsed: number;
    status: 'below_min' | 'in_range' | 'at_max' | 'exceeded';
  }> {
    const influencer = influencersData.find(i => i.id === influencerId);
    if (!influencer) return [];

    return services.map(service => {
      const current = this.getServiceReferralCount(influencerId, service.id);
      const min = service.minReferrals || 0;
      const max = service.maxReferrals || Infinity;

      let status: 'below_min' | 'in_range' | 'at_max' | 'exceeded';
      if (current < min) {
        status = 'below_min';
      } else if (current >= max) {
        status = current > max ? 'exceeded' : 'at_max';
      } else {
        status = 'in_range';
      }

      const percentageUsed = max === Infinity ? 0 : (current / max) * 100;

      return {
        serviceId: service.id,
        serviceName: service.name,
        current,
        min,
        max: max === Infinity ? undefined : max,
        percentageUsed,
        status,
      };
    });
  },

  /**
   * Get summary of all influencers approaching max referrals
   */
  getApproachingMaxSummary(): Array<{
    influencerId: number;
    influencerName: string;
    services: Array<{
      serviceName: string;
      current: number;
      max: number;
      percentageUsed: number;
    }>;
  }> {
    const summary = influencersData
      .map(influencer => {
        const statuses = this.getInfluencerReferralStatus(influencer.id);
        const approachingOrAtMax = statuses.filter(
          s => (s.status === 'at_max' || s.status === 'exceeded' || s.percentageUsed >= 80) && s.max
        );

        return {
          influencerId: influencer.id,
          influencerName: influencer.name,
          services: approachingOrAtMax.map(s => ({
            serviceName: s.serviceName,
            current: s.current,
            max: s.max!,
            percentageUsed: s.percentageUsed,
          })),
        };
      })
      .filter(item => item.services.length > 0);

    return summary;
  },
};
