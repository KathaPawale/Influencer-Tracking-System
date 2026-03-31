import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getServices, formatPrice } from '@/lib/servicesStore';
import { onServicesChange } from '@/lib/dataSync';
import { FileText, DollarSign, TrendingUp, PresentationIcon, Users, Calculator } from 'lucide-react';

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
    description: 'We create investor-ready pitch decks that combine compelling storytelling, clean design and strategic insight.',
    price: 49999,
    features: [
      'Customized pitch decks',
      'Visually appealing designs',
      'Investor-focused content',
      'Clarity on business model',
      'Early to growth-stage',
    ],
    cta: "Get Pitch Deck",
    illustration: pitchDeckIllustration,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'pitch-deck-premium',
    icon: DollarSign,
    title: 'Premium Pitch Deck',
    highlight: 'Premium',
    description: 'Complete fundraising package including pitch deck, one-pager, executive summary, and investor outreach strategy.',
    price: 99999,
    features: [
      'Everything in Standard',
      'One-page summary',
      'Investor teaser document',
      'Outreach strategy',
      'Mock pitch session',
    ],
    cta: 'Get Premium',
    illustration: businessPlanIllustration,
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'financial-model',
    icon: TrendingUp,
    title: 'Financial Model',
    highlight: 'Projections',
    description: "Comprehensive financial model with revenue projections, unit economics, and scenario planning.",
    price: 39999,
    features: [
      '5-year projections',
      'Revenue model',
      'Unit economics',
      'Burn rate analysis',
      'Scenario planning',
    ],
    cta: 'Get Financial Model',
    illustration: financialModellingIllustration,
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: 'business-valuation',
    icon: PresentationIcon,
    title: 'Business Valuation',
    highlight: 'Valuation',
    description: 'Comprehensive valuation report using multiple methodologies, perfect for fundraising negotiations.',
    price: 59999,
    features: [
      'DCF valuation',
      'Comparable analysis',
      'Transaction analysis',
      'Market valuation',
      'Negotiation support',
    ],
    cta: 'Get Valuation',
    illustration: investorPresentationIllustration,
    color: 'from-orange-500 to-red-500'
  },
  {
    id: 'investor-connect',
    icon: Users,
    title: 'Investor Connect',
    highlight: 'Connect',
    description: 'Direct introductions to our network of 200+ active VCs and Angels matched to your stage.',
    price: 149999,
    features: [
      'Investor matching',
      'Warm introductions',
      'Access to 200+ VCs',
      'Demo day opportunities',
      'Ongoing support',
    ],
    cta: 'Meet Investors',
    illustration: investorConnectIllustration,
    color: 'from-indigo-500 to-blue-500'
  },
  {
    id: 'strategy-session',
    icon: Calculator,
    title: '1:1 Strategy',
    highlight: 'Session',
    description: 'Deep-dive strategy session with our founding team to address your fundraising challenges.',
    price: 9999,
    features: [
      '90-minute video call',
      'Pre-session questionnaire',
      'Action plan',
      'Session recording',
      'Email summary',
    ],
    cta: 'Book Session',
    illustration: strategyConsultingIllustration,
    color: 'from-rose-500 to-pink-500'
  },
];

export const ServiceGrid = () => {
  const location = useLocation();
  const [serviceBoxes, setServiceBoxes] = useState<any[]>(defaultServiceBoxes);

  const loadServicesData = () => {
    try {
      const storeServices = getServices();
      if (storeServices && storeServices.length > 0) {
        const displayServices = storeServices.map((service: any) => {
          const matchingDefault = defaultServiceBoxes.find(s => s.id === service.id);
          return {
            id: service.id,
            icon: matchingDefault?.icon || FileText,
            title: service.name,
            highlight: service.name.split(' ').pop() || 'Service',
            description: service.shortDescription,
            features: service.features?.slice(0, 5) || ['Feature not specified'],
            price: service.price || 0,
            cta: 'Get Service',
            illustration: matchingDefault?.illustration || pitchDeckIllustration,
            color: matchingDefault?.color || 'from-blue-500 to-cyan-500',
          };
        });
        setServiceBoxes(displayServices);
      }
    } catch (error) {
      console.error('Error loading services:', error);
      setServiceBoxes(defaultServiceBoxes);
    }
  };

  useEffect(() => {
    loadServicesData();
  }, []);

  useEffect(() => {
    const unsubscribe = onServicesChange(() => {
      loadServicesData();
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const getCheckoutUrl = (serviceId: string) => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    const token = params.get('token');
    const exp = params.get('exp');
    
    let checkoutUrl = `/checkout/${serviceId}`;
    const checkoutParams = new URLSearchParams();
    
    if (ref) checkoutParams.append('ref', ref);
    if (token) checkoutParams.append('token', token);
    if (exp) checkoutParams.append('exp', exp);
    
    const queryString = checkoutParams.toString();
    return queryString ? `${checkoutUrl}?${queryString}` : checkoutUrl;
  };

  return (
    <section className="py-16 sm:py-24 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {serviceBoxes.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className={`group relative rounded-2xl overflow-hidden border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1`}
              style={{
                borderColor: service.color.split('to-')[1] ? `var(--color-${service.color.split('to-')[1]})` : '#e5e7eb',
              }}
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-5 group-hover:opacity-10 transition-opacity`} />

              {/* Content */}
              <div className="relative p-6 sm:p-8 flex flex-col h-full">
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${service.color} p-3 mb-4 group-hover:scale-110 transition-transform`}>
                  <service.icon className="w-full h-full text-white" />
                </div>

                {/* Title */}
                <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground mb-2">
                  {service.title.replace(service.highlight, '').trim()}{' '}
                  <span className={`bg-gradient-to-r ${service.color} bg-clip-text text-transparent`}>
                    {service.highlight}
                  </span>
                </h3>

                {/* Description */}
                <p className="text-muted-foreground text-sm sm:text-base mb-6 line-clamp-2">
                  {service.description}
                </p>

                {/* Price */}
                <div className="mb-6">
                  <p className="text-xs text-muted-foreground mb-1">Starting at</p>
                  <p className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${service.color} bg-clip-text text-transparent`}>
                    {formatPrice(service.price)}
                  </p>
                </div>

                {/* Features */}
                <ul className="space-y-2 mb-6 flex-1">
                  {service.features.slice(0, 3).map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${service.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                        <Check size={10} className="text-white" />
                      </div>
                      <span className="text-foreground text-xs sm:text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Link
                  to={getCheckoutUrl(service.id)}
                  className={`inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r ${service.color} text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 group-hover:gap-3`}
                >
                  {service.cta}
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Hover Border Animation */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${service.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
