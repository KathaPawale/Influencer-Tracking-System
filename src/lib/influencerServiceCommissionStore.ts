// Influencer Service Commission Store - Per-service commission configuration
import { services } from './services';

export interface InfluencerServiceCommission {
  influencerId: number;
  serviceId: string;
  commissionRate: number;      // 5-100%
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  discount?: number;            // Optional customer-facing discount
  isActive: boolean;
}

const STORAGE_KEY = 'influencer_service_commissions';

// Initialize default commissions for each influencer-service pair
const getInitialCommissions = (): InfluencerServiceCommission[] => {
  const commissions: InfluencerServiceCommission[] = [];
  
  // Influencer IDs: 1=Katha, 2=Shark20, 3=Deal10, 4=VCInsider, 5=Founders, 6=InvNow
  const influencerIds = [1, 2, 3, 4, 5, 6];
  
  influencerIds.forEach(influencerId => {
    services.forEach(service => {
      const baseRate = influencerId === 1 ? 25 : influencerId === 2 ? 20 : 15;
      
      commissions.push({
        influencerId,
        serviceId: service.id,
        commissionRate: baseRate,
        tier: influencerId === 1 ? 'Platinum' : influencerId === 2 ? 'Gold' : 'Silver',
        discount: undefined,
        isActive: true,
      });
    });
  });
  
  return commissions;
};

let commissionsData: InfluencerServiceCommission[] = (() => {
  if (typeof window === 'undefined') return getInitialCommissions();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : getInitialCommissions();
  } catch {
    return getInitialCommissions();
  }
})();

// Save to localStorage
const saveCommissions = (data: InfluencerServiceCommission[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    commissionsData = data;
  } catch (error) {
    console.error('Failed to save commissions:', error);
  }
};

// Get commission for specific influencer and service
export const getInfluencerServiceCommission = (
  influencerId: number,
  serviceId: string
): InfluencerServiceCommission | undefined => {
  return commissionsData.find(
    c => c.influencerId === influencerId && c.serviceId === serviceId
  );
};

// Get all commissions for an influencer
export const getInfluencerCommissions = (
  influencerId: number
): InfluencerServiceCommission[] => {
  return commissionsData.filter(c => c.influencerId === influencerId);
};

// Get all commissions for a service
export const getServiceCommissions = (
  serviceId: string
): InfluencerServiceCommission[] => {
  return commissionsData.filter(c => c.serviceId === serviceId);
};

// Update commission
export const updateInfluencerServiceCommission = (
  influencerId: number,
  serviceId: string,
  updates: Partial<Omit<InfluencerServiceCommission, 'influencerId' | 'serviceId'>>
): void => {
  const index = commissionsData.findIndex(
    c => c.influencerId === influencerId && c.serviceId === serviceId
  );
  
  if (index !== -1) {
    commissionsData[index] = {
      ...commissionsData[index],
      ...updates,
    };
    saveCommissions([...commissionsData]);
  }
};

// Add commission for new influencer
export const addInfluencerCommissions = (
  influencerId: number,
  defaultRate: number = 15,
  defaultTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' = 'Silver'
): void => {
  const newCommissions = services.map(service => ({
    influencerId,
    serviceId: service.id,
    commissionRate: defaultRate,
    tier: defaultTier,
    discount: undefined,
    isActive: true,
  }));
  
  commissionsData = [...commissionsData, ...newCommissions];
  saveCommissions(commissionsData);
};

// Remove all commissions for an influencer
export const removeInfluencerCommissions = (influencerId: number): void => {
  commissionsData = commissionsData.filter(c => c.influencerId !== influencerId);
  saveCommissions(commissionsData);
};

// Get all commissions
export const getAllCommissions = (): InfluencerServiceCommission[] => {
  return commissionsData;
};

// Refresh from storage
export const refreshCommissionsData = (): void => {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    commissionsData = stored ? JSON.parse(stored) : getInitialCommissions();
  } catch {
    commissionsData = getInitialCommissions();
  }
};
