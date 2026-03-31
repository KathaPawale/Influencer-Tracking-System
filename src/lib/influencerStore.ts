// Unified influencer data with localStorage persistence
import { notifyInfluencersChange } from './dataSync';

export interface Influencer {
  id: number;
  name: string;
  code: string;
  discount: number;
  commissionRate: number;
  sales: number;
  revenue: number;
  email: string;
  phone: string;
  joined: string;
  bankDetails: {
    accountName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    upiId?: string;
  };
}

const INFLUENCERS_STORAGE_KEY = 'impactful_pitch_influencers';

// Initial data
const INITIAL_INFLUENCERS: Influencer[] = [
  {
    id: 1,
    name: 'Katha Pawale',
    code: 'KATHA',
    discount: 20,
    commissionRate: 25,
    sales: 0,
    revenue: 0,
    email: 'katha@influencer.com',
    phone: '9876543210',
    joined: '2024-01-01',
    bankDetails: {
      accountName: 'Katha Pawale',
      accountNumber: '1234567890123456',
      ifscCode: 'SBIN0001234',
      bankName: 'State Bank of India',
      upiId: 'katha@upi',
    },
  },
  {
    id: 2,
    name: 'Shark Tank Fan Page',
    code: 'SHARK20',
    discount: 20,
    commissionRate: 20,
    sales: 0,
    revenue: 0,
    email: 'shark@fan.com',
    phone: '9876543211',
    joined: '2024-01-05',
    bankDetails: {
      accountName: 'Shark Tank Media',
      accountNumber: '9876543210987654',
      ifscCode: 'HDFC0005678',
      bankName: 'HDFC Bank',
      upiId: 'sharktank@upi',
    },
  },
  {
    id: 3,
    name: 'Startup Guru',
    code: 'DEAL10',
    discount: 10,
    commissionRate: 15,
    sales: 0,
    revenue: 0,
    email: 'guru@startup.in',
    phone: '9876543212',
    joined: '2024-01-10',
    bankDetails: {
      accountName: 'Startup Guru Media',
      accountNumber: '5678901234567890',
      ifscCode: 'ICIC0009012',
      bankName: 'ICICI Bank',
    },
  },
  {
    id: 4,
    name: 'VC Insider',
    code: 'VCINSIDER15',
    discount: 15,
    commissionRate: 10,
    sales: 0,
    revenue: 0,
    email: 'vc@insider.com',
    phone: '9876543213',
    joined: '2024-01-12',
    bankDetails: {
      accountName: 'VC Insider Pvt Ltd',
      accountNumber: '3456789012345678',
      ifscCode: 'KKBK0003456',
      bankName: 'Kotak Mahindra Bank',
      upiId: 'vcinsider@upi',
    },
  },
  {
    id: 5,
    name: "Founder's Circle",
    code: 'FOUNDERS',
    discount: 25,
    commissionRate: 20,
    sales: 0,
    revenue: 0,
    email: 'founders@circle.io',
    phone: '9876543214',
    joined: '2024-01-15',
    bankDetails: {
      accountName: "Founder's Circle Media",
      accountNumber: '4567890123456789',
      ifscCode: 'AXAB0001234',
      bankName: 'Axis Bank',
      upiId: 'founders@upi',
    },
  },
  {
    id: 6,
    name: 'Investor Network',
    code: 'INVNOW',
    discount: 15,
    commissionRate: 15,
    sales: 0,
    revenue: 0,
    email: 'network@investor.com',
    phone: '9876543215',
    joined: '2024-01-18',
    bankDetails: {
      accountName: 'Investor Network Ltd',
      accountNumber: '7890123456789012',
      ifscCode: 'BKID0002345',
      bankName: 'Bank of India',
    },
  },
];

// Get all influencers from localStorage or initial data
const getAllInfluencers = (): Influencer[] => {
  if (typeof window === 'undefined') return INITIAL_INFLUENCERS;
  
  try {
    const stored = localStorage.getItem(INFLUENCERS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Check if data has sales/revenue, if not use initial data
      if (Array.isArray(parsed) && parsed.length > 0 && 'sales' in parsed[0] && 'revenue' in parsed[0]) {
        return parsed;
      }
    }
    // Initialize localStorage with INITIAL_INFLUENCERS if empty or corrupted
    localStorage.setItem(INFLUENCERS_STORAGE_KEY, JSON.stringify(INITIAL_INFLUENCERS));
    return INITIAL_INFLUENCERS;
  } catch {
    // Clear corrupted data and use initial data
    localStorage.removeItem(INFLUENCERS_STORAGE_KEY);
    localStorage.setItem(INFLUENCERS_STORAGE_KEY, JSON.stringify(INITIAL_INFLUENCERS));
    return INITIAL_INFLUENCERS;
  }
};

// Shared influencer data - single source of truth
export let influencersData: Influencer[] = getAllInfluencers();

// Save influencers to localStorage
const saveInfluencers = (influencers: Influencer[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(INFLUENCERS_STORAGE_KEY, JSON.stringify(influencers));
    influencersData = influencers;
  } catch (error) {
    console.error('Failed to save influencers:', error);
  }
};

// Add new influencer
export const addInfluencer = (influencer: Influencer): void => {
  const updated = [...influencersData, influencer];
  saveInfluencers(updated);
  notifyInfluencersChange(updated);
};

// Update influencer stats (sales, revenue)
export const updateInfluencerStats = (id: number, stats: { sales?: number; revenue?: number }): void => {
  const influencer = getAllInfluencers().find(inf => inf.id === id);
  if (!influencer) return;
  
  const updated = influencersData.map(inf => {
    if (inf.id === id) {
      const newSales = (inf.sales || 0) + (stats.sales || 0);
      const newRevenue = (inf.revenue || 0) + (stats.revenue || 0);
      const tierInfo = getTier(newRevenue);
      
      return {
        ...inf,
        sales: newSales,
        revenue: newRevenue,
        commissionRate: tierInfo.rate,
        tier: tierInfo.tier,
      };
    }
    return inf;
  });
  saveInfluencers(updated);
  notifyInfluencersChange(updated);
};

// Update influencer
export const updateInfluencer = (id: number, updates: Partial<Influencer>): void => {
  const updated = influencersData.map(inf => 
    inf.id === id ? { ...inf, ...updates } : inf
  );
  saveInfluencers(updated);
  notifyInfluencersChange(updated);
};

// Delete influencer
export const deleteInfluencer = (id: number): void => {
  const updated = influencersData.filter(inf => inf.id !== id);
  saveInfluencers(updated);
  notifyInfluencersChange(updated);
};

// Get influencers (always fresh from storage)
export const getInfluencers = (): Influencer[] => {
  return getAllInfluencers();
};

// Get by code
export const getInfluencerByCode = (code: string): Influencer | undefined => {
  return getAllInfluencers().find(influencer => influencer.code.toUpperCase() === code.toUpperCase());
};

// Get by ID
export const getInfluencerById = (id: number | string): Influencer | undefined => {
  return getAllInfluencers().find(influencer => influencer.id === Number(id));
};

// Hook to refresh data
export const refreshInfluencersData = (): void => {
  influencersData = getAllInfluencers();
};
