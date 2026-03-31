import { motion } from 'framer-motion';
import { Check, X, Star, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const plans = [
  {
    name: 'Starter',
    description: 'Perfect for early-stage founders',
    price: 49999,
    popular: false,
    features: [
      { name: 'Pitch Deck (15 slides)', included: true },
      { name: 'Basic Financial Model', included: true },
      { name: 'Market Research', included: true },
      { name: '2 Revisions', included: true },
      { name: 'Investor Database Access', included: false },
      { name: 'Mock Pitch Session', included: false },
      { name: '1:1 Strategy Calls', included: false },
      { name: 'Investor Introductions', included: false },
    ],
  },
  {
    name: 'Growth',
    description: 'For serious fundraisers',
    price: 149999,
    popular: true,
    features: [
      { name: 'Premium Pitch Deck (25 slides)', included: true },
      { name: 'Advanced Financial Model', included: true },
      { name: 'Competitive Analysis', included: true },
      { name: 'Unlimited Revisions', included: true },
      { name: 'Investor Database Access', included: true },
      { name: 'Mock Pitch Session', included: true },
      { name: '3 Strategy Calls', included: true },
      { name: 'Investor Introductions', included: false },
    ],
  },
  {
    name: 'Enterprise',
    description: 'Complete fundraising solution',
    price: 299999,
    popular: false,
    features: [
      { name: 'Premium Pitch Deck (25 slides)', included: true },
      { name: 'Advanced Financial Model', included: true },
      { name: 'Business Valuation Report', included: true },
      { name: 'Unlimited Revisions', included: true },
      { name: 'Investor Database Access', included: true },
      { name: 'Weekly Mock Pitches', included: true },
      { name: 'Unlimited Strategy Calls', included: true },
      { name: '10 Warm Introductions', included: true },
    ],
  },
];

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const PricingComparison = () => {
  return (
    <section className="py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="badge-accent mb-3 inline-block">Pricing</span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Choose Your <span className="gradient-text">Growth Path</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              Transparent pricing with no hidden fees. All plans include our satisfaction guarantee.
            </p>
          </motion.div>
        </div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className={`relative rounded-2xl border-2 p-6 sm:p-8 bg-card transition-all duration-300 ${
                plan.popular
                  ? 'border-primary shadow-xl shadow-primary/10 scale-105'
                  : 'border-border hover:border-primary/30'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg">
                    <Sparkles size={14} />
                    Most Popular
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-6">
                <h3 className="font-display font-bold text-xl text-foreground mb-1">{plan.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="font-display text-4xl font-bold text-foreground">
                    {formatPrice(plan.price)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">One-time payment</p>
              </div>

              {/* Features List */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    {feature.included ? (
                      <div className="w-5 h-5 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-success" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <X size={12} className="text-muted-foreground" />
                      </div>
                    )}
                    <span className={feature.included ? 'text-foreground' : 'text-muted-foreground'}>
                      {feature.name}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Link
                to="/contact"
                className={`w-full py-3 px-6 rounded-xl font-semibold text-center flex items-center justify-center gap-2 transition-all duration-300 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg hover:shadow-xl hover:-translate-y-0.5'
                    : 'bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground'
                }`}
              >
                Get Started
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Bottom Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center mt-10 sm:mt-12"
        >
          <p className="text-muted-foreground text-sm">
            Need a custom solution?{' '}
            <Link to="/contact" className="text-primary font-semibold hover:underline">
              Contact us for enterprise pricing
            </Link>
          </p>
        </motion.div>
      </div>
    </section>
  );
};
