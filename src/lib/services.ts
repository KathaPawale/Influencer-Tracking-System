// Service/Course catalog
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
  minReferrals?: number;        // Minimum referrals needed
  maxReferrals?: number;        // Maximum referrals allowed
  serviceDiscount?: number;     // Discount amount for this service
  serviceCommissionRate?: number; // Commission rate for this service
}

export const services: Service[] = [
  {
    id: 'pitch-deck-standard',
    name: 'Pitch Deck Creation',
    shortDescription: 'Professional investor-ready pitch deck',
    description: 'Get a compelling, investor-ready pitch deck crafted by experts who have helped startups raise millions. Includes story development, design, and investor insights.',
    price: 49999,
    currency: 'INR',
    category: 'pitch-deck',
    popular: true,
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

export const getServiceById = (id: string): Service | undefined => {
  return services.find(s => s.id === id);
};

export const getServicesByCategory = (category: Service['category']): Service[] => {
  return services.filter(s => s.category === category);
};

export const formatPrice = (price: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};
