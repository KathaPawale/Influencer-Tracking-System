import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { FileText, DollarSign, TrendingUp, PresentationIcon, Users, Calculator, ArrowRight, Check } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getServices, formatPrice } from '@/lib/servicesStore';
import { onServicesChange } from '@/lib/dataSync';

// Import illustrations
import pitchDeckIllustration from '@/assets/illustrations/pitch-deck.png';
import businessPlanIllustration from '@/assets/illustrations/business-plan.png';
import financialModellingIllustration from '@/assets/illustrations/financial-modelling.png';
import investorPresentationIllustration from '@/assets/illustrations/investor-presentation.png';
import investorConnectIllustration from '@/assets/illustrations/investor-connect.png';
import strategyConsultingIllustration from '@/assets/illustrations/strategy-consulting.png';

const defaultServiceBoxes = [
  {
    id: 'pitch-deck-standard',
    icon: FileText,
    title: 'Pitch Deck Design',
    highlight: 'Design',
    description: 'We create investor-ready pitch decks that combine compelling storytelling, clean design and strategic insight. Our decks are tailored to showcase your vision, traction and potential — all in a format that investors expect.',
    price: 49999,
    features: [
      'Customized, narrative-driven pitch decks',
      'Visually appealing designs tailored to your brand',
      'Investor-focused content highlighting traction, team and market',
      'Clarity on business model, financials and growth strategy',
      'Designed to match early-stage to growth-stage needs',
    ],
    cta: "Let's Build your Winning Deck",
    illustration: pitchDeckIllustration,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'pitch-deck-premium',
    icon: DollarSign,
    title: 'Premium Pitch Deck',
    highlight: 'Premium',
    description: 'Complete fundraising package including pitch deck, one-pager, executive summary, and personalized investor outreach strategy.',
    price: 99999,
    features: [
      'Everything in Standard Pitch Deck',
      'One-page executive summary',
      'Investor teaser document',
      'Personalized outreach strategy',
      'Mock pitch session with feedback',
      'Unlimited revisions for 30 days',
    ],
    cta: 'Get Premium Package',
    illustration: businessPlanIllustration,
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'financial-model',
    icon: TrendingUp,
    title: 'Financial Model & Projections',
    highlight: 'Projections',
    description: "Comprehensive financial model with revenue projections, unit economics, burn rate analysis, and scenario planning.",
    price: 39999,
    features: [
      '5-year financial projections',
      'Revenue model development',
      'Unit economics analysis',
      'Burn rate & runway calculations',
      'Scenario analysis (best/worst case)',
      'Excel model with documentation',
    ],
    cta: 'Get Financial Model',
    illustration: financialModellingIllustration,
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: 'business-valuation',
    icon: PresentationIcon,
    title: 'Business Valuation Report',
    highlight: 'Valuation',
    description: 'Get a comprehensive valuation report using multiple methodologies, perfect for fundraising negotiations.',
    price: 59999,
    features: [
      'DCF valuation methodology',
      'Comparable company analysis',
      'Precedent transaction analysis',
      'Market-based valuation',
      'Detailed valuation report',
      'Negotiation support',
    ],
    cta: 'Get Valuation Report',
    illustration: investorPresentationIllustration,
    color: 'from-orange-500 to-red-500'
  },
  {
    id: 'investor-connect',
    icon: Users,
    title: 'Investor Connect',
    highlight: 'Connect',
    description: 'Direct introductions to our network of 200+ active VCs and Angels. We match you with investors who are the right fit for your stage and sector.',
    price: 149999,
    features: [
      'Curated investor matching based on your profile',
      'Warm introductions to decision-makers',
      'Access to 200+ active VCs and Angels',
      'Pitch event and demo day opportunities',
      'Ongoing relationship management support',
    ],
    cta: 'Meet Your Investors',
    illustration: investorConnectIllustration,
    color: 'from-indigo-500 to-blue-500'
  },
  {
    id: 'strategy-session',
    icon: Calculator,
    title: '1:1 Strategy Session',
    highlight: 'Session',
    description: 'Deep-dive strategy session with our founding team to address your specific fundraising challenges.',
    price: 9999,
    features: [
      '90-minute video call',
      'Pre-session questionnaire',
      'Personalized action plan',
      'Recording of session',
      'Follow-up email summary',
      'Priority email support for 1 week',
    ],
    cta: 'Book Strategy Session',
    illustration: strategyConsultingIllustration,
    color: 'from-rose-500 to-pink-500'
  },
];

// Icon mapping for dynamically created services
const iconMap: Record<string, any> = {
  'pitch-deck': FileText,
  'financial': DollarSign,
  'valuation': TrendingUp,
  'consulting': PresentationIcon,
  'bundle': Users,
};

// Color mapping for dynamically created services
const colorMap: Record<string, string> = {
  'pitch-deck': 'from-blue-500 to-cyan-500',
  'financial': 'from-green-500 to-emerald-500',
  'valuation': 'from-orange-500 to-red-500',
  'consulting': 'from-purple-500 to-pink-500',
  'bundle': 'from-indigo-500 to-blue-500',
};

// Convert store service to display format
const convertServiceToDisplay = (service: any, index: number) => {
  const category = service.category || 'consulting';
  const icon = iconMap[category] || FileText;
  const color = colorMap[category] || 'from-blue-500 to-cyan-500';
  
  return {
    id: service.id,
    icon,
    title: service.name,
    highlight: service.name.split(' ').pop() || 'Service',
    description: service.shortDescription,
    features: service.features || ['Feature not specified'],
    price: service.price || 0,
    cta: 'Get Service',
    illustration: pitchDeckIllustration,
    color,
  };
};

export const ServiceBoxes = () => {
  const location = useLocation();
  const [serviceBoxes, setServiceBoxes] = useState<any[]>(defaultServiceBoxes);

  // Function to load and convert services
  const loadServicesData = () => {
    try {
      const storeServices = getServices();
      // If store has services, use them
      // Otherwise use defaults
      if (storeServices && storeServices.length > 0) {
        // Convert store services
        const displayServices = storeServices.map((service, index) => convertServiceToDisplay(service, index));
        setServiceBoxes(displayServices);
      } else {
        // Use default services if no store services
        setServiceBoxes(defaultServiceBoxes);
      }
    } catch (error) {
      console.error('Error loading services:', error);
      // Fallback to default services
      setServiceBoxes(defaultServiceBoxes);
    }
  };

  // Fetch services from store on component mount
  useEffect(() => {
    loadServicesData();
  }, []);

  // Subscribe to service changes from admin panel
  useEffect(() => {
    const unsubscribe = onServicesChange(() => {
      console.log('📦 Services updated! Reloading services on home page...');
      loadServicesData();
    });

    // Cleanup on unmount
    return () => {
      unsubscribe();
    };
  }, []);
  
  // Build checkout URL with referral parameters preserved
  const getCheckoutUrl = (serviceId: string) => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    const token = params.get('token');
    const exp = params.get('exp');
    
    let checkoutUrl = `/checkout/${serviceId}`;
    const checkoutParams = new URLSearchParams();
    
    // Preserve referral parameters
    if (ref) checkoutParams.append('ref', ref);
    if (token) checkoutParams.append('token', token);
    if (exp) checkoutParams.append('exp', exp);
    
    const queryString = checkoutParams.toString();
    return queryString ? `${checkoutUrl}?${queryString}` : checkoutUrl;
  };

  return (
    <section className="py-16 sm:py-24 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-20 sm:space-y-32">
          {serviceBoxes.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className={`flex flex-col lg:flex-row items-center gap-8 lg:gap-16 ${
                index % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
            >
              {/* Content */}
              <div className="flex-1 space-y-6">
                {/* Icon with gradient background */}
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center shadow-lg shadow-primary/20 hover:shadow-xl transition-all`}>
                  <service.icon className="w-8 h-8 text-white" strokeWidth={1.5} />
                </div>

                {/* Title */}
                <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
                  {service.title.replace(service.highlight, '').trim()}{' '}
                  <span className={`bg-gradient-to-r ${service.color} bg-clip-text text-transparent`}>{service.highlight}</span>
                </h3>

                {/* Description */}
                <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-xl">
                  {service.description}
                </p>

                {/* Price Section */}
                {service.price > 0 && (
                  <div className="inline-flex items-baseline gap-2 px-4 py-2.5 bg-secondary/50 rounded-lg border border-border/50">
                    <span className="text-sm text-muted-foreground">Starting at</span>
                    <span className="text-2xl sm:text-3xl font-bold text-foreground">{formatPrice(service.price)}</span>
                  </div>
                )}

                {/* Features List */}
                <ul className="space-y-3">
                  {service.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${service.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <Check size={11} className="text-white" />
                      </div>
                      <span className="text-foreground text-sm sm:text-base">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Link
                  to={getCheckoutUrl(service.id)}
                  className={`inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-semibold text-sm sm:text-base bg-gradient-to-r ${service.color} text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 group`}
                >
                  {service.cta}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Visual/Illustration Placeholder */}
              <div className="flex-1 w-full max-w-lg">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="relative"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${service.color} rounded-2xl blur-3xl opacity-20`} />
                  <img
                    src={service.illustration}
                    alt={service.title}
                    className="relative w-full h-auto rounded-2xl shadow-2xl"
                  />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
