// Services Store with localStorage persistence
import { notifyServicesChange } from './dataSync';
import { createServiceStatCard, deleteServiceStat } from './serviceStatsStore';

export interface Service {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  currency: string;
  features: string[];
  category: 'pitch-deck' | 'financial' | 'valuation' | 'consulting' | 'bundle';
  popular?: boolean;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
  serviceDiscount?: number;     // Service-specific discount %
  serviceCommissionRate?: number; // Service-specific commission %
  minReferrals?: number;        // Minimum referrals needed
  maxReferrals?: number;        // Maximum referrals allowed
}

const SERVICES_STORAGE_KEY = 'pitch_powerhouse_services';

const INITIAL_SERVICES: Service[] = [
  {
    id: 'pitch-deck-standard',
    name: 'Pitch Deck Creation',
    shortDescription: 'Professional investor-ready pitch deck',
    description: 'Get a compelling, investor-ready pitch deck crafted by experts who have helped startups raise millions. Includes story development, design, and investor insights.',
    price: 49999,
    currency: 'INR',
    category: 'pitch-deck',
    popular: true,
    serviceDiscount: 5,
    serviceCommissionRate: 20,
    features: [
      '15-20 professionally designed slides',
      'Compelling narrative development',
      'Market analysis & competitive positioning',
      'Financial projections visualization',
      '2 rounds of revisions',
      'Investor-ready PDF & PPT formats',
    ],
  },
  {
    id: 'pitch-deck-premium',
    name: 'Premium Pitch Deck',
    shortDescription: 'Complete fundraising package',
    description: 'Our comprehensive package for serious founders. Includes pitch deck, one-pager, executive summary, and personalized investor outreach strategy.',
    price: 99999,
    currency: 'INR',
    category: 'pitch-deck',
    serviceDiscount: 5,
    serviceCommissionRate: 20,
    features: [
      'Everything in Standard Pitch Deck',
      'One-page executive summary',
      'Investor teaser document',
      'Personalized outreach strategy',
      'Mock pitch session with feedback',
      'Unlimited revisions for 30 days',
    ],
  },
  {
    id: 'financial-model',
    name: 'Financial Model & Projections',
    shortDescription: '5-year financial forecasting',
    description: 'Comprehensive financial model with revenue projections, unit economics, burn rate analysis, and scenario planning.',
    price: 39999,
    currency: 'INR',
    category: 'financial',
    serviceDiscount: 8,
    serviceCommissionRate: 18,
    features: [
      '5-year financial projections',
      'Revenue model development',
      'Unit economics analysis',
      'Burn rate & runway calculations',
      'Scenario analysis (best/worst case)',
      'Excel model with documentation',
    ],
  },
  {
    id: 'business-valuation',
    name: 'Business Valuation Report',
    shortDescription: 'Professional startup valuation',
    description: 'Get a comprehensive valuation report using multiple methodologies, perfect for fundraising negotiations.',
    price: 59999,
    currency: 'INR',
    category: 'valuation',
    serviceDiscount: 8,
    serviceCommissionRate: 18,
    features: [
      'DCF valuation methodology',
      'Comparable company analysis',
      'Precedent transaction analysis',
      'Market-based valuation',
      'Detailed valuation report',
      'Negotiation support',
    ],
  },
  {
    id: 'investor-connect',
    name: 'Investor Connect Program',
    shortDescription: 'Direct introductions to investors',
    description: 'Get warm introductions to our network of 200+ active investors including VCs, Angels, and Family Offices.',
    price: 149999,
    currency: 'INR',
    category: 'consulting',
    popular: true,
    serviceDiscount: 10,
    serviceCommissionRate: 25,
    features: [
      'Access to 200+ investor network',
      'Personalized investor matching',
      '5 warm introductions guaranteed',
      'Investor meeting preparation',
      'Term sheet negotiation support',
      '3 months of support',
    ],
  },
  {
    id: 'strategy-session',
    name: '1:1 Strategy Session',
    shortDescription: '90-minute expert consultation',
    description: 'Deep-dive strategy session with our founding team to address your specific fundraising challenges.',
    price: 9999,
    currency: 'INR',
    category: 'consulting',
    serviceDiscount: 3,
    serviceCommissionRate: 15,
    features: [
      '90-minute video call',
      'Pre-session questionnaire',
      'Personalized action plan',
      'Recording of session',
      'Follow-up email summary',
      'Priority email support for 1 week',
    ],
  },
];

// Get all services from localStorage or initial data
const getAllServices = (): Service[] => {
  if (typeof window === 'undefined') return INITIAL_SERVICES;

  try {
    const stored = localStorage.getItem(SERVICES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : INITIAL_SERVICES;
  } catch {
    return INITIAL_SERVICES;
  }
};

// Shared services data - single source of truth
export let servicesData: Service[] = getAllServices();

// Save services to localStorage
const saveServices = (services: Service[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(services));
    servicesData = services;
  } catch (error) {
    console.error('Failed to save services:', error);
  }
};

// Add new service
export const addService = (service: Service): void => {
  const serviceWithDates = {
    ...service,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const updated = [...servicesData, serviceWithDates];
  saveServices(updated);
  refreshServicesData(); // Trigger refresh
  
  // Automatically create stat card for new service with all service details
  createServiceStatCard(serviceWithDates.id, serviceWithDates.name, serviceWithDates);
  
  notifyServicesChange(updated);
};

// Update service
export const updateService = (id: string, updates: Partial<Service>): void => {
  const updated = servicesData.map((svc) =>
    svc.id === id
      ? {
          ...svc,
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      : svc
  );
  saveServices(updated);
  refreshServicesData();
  notifyServicesChange(updated);
};

// Delete service
export const deleteService = (id: string): void => {
  const updated = servicesData.filter((svc) => svc.id !== id);
  saveServices(updated);
  refreshServicesData();
  
  // Delete associated stat card
  deleteServiceStat(id);
  
  notifyServicesChange(updated);
};

// Move service up in order
export const moveServiceUp = (id: string): void => {
  const index = servicesData.findIndex((svc) => svc.id === id);
  if (index > 0) {
    const updated = [...servicesData];
    [updated[index], updated[index - 1]] = [updated[index - 1], updated[index]];
    saveServices(updated);
    refreshServicesData();
    notifyServicesChange(updated);
  }
};

// Move service down in order
export const moveServiceDown = (id: string): void => {
  const index = servicesData.findIndex((svc) => svc.id === id);
  if (index < servicesData.length - 1) {
    const updated = [...servicesData];
    [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
    saveServices(updated);
    refreshServicesData();
    notifyServicesChange(updated);
  }
};

// Get all services (always fresh from storage)
export const getServices = (): Service[] => {
  return getAllServices();
};

// Get service by ID
export const getServiceById = (id: string): Service | undefined => {
  return getAllServices().find((s) => s.id === id);
};

// Get services by category
export const getServicesByCategory = (
  category: Service['category']
): Service[] => {
  return getAllServices().filter((s) => s.category === category);
};

// Get popular services
export const getPopularServices = (): Service[] => {
  return getAllServices().filter((s) => s.popular);
};

// Hook to refresh data
export const refreshServicesData = (): void => {
  servicesData = getAllServices();
};

// Format price
export const formatPrice = (price: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};
