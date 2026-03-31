import { useState } from 'react';
import { motion } from 'framer-motion';
import { Service, formatPrice } from '@/lib/servicesStore';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { PaymentModal } from './PaymentModal';

interface ServiceCardProps {
  service: Service;
  index?: number;
}

export const ServiceCard = ({ service, index = 0 }: ServiceCardProps) => {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  return (
    <>
      <div className={`${service.popular ? 'pt-5' : ''}`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.1, duration: 0.5 }}
          className={`relative flex flex-col h-full min-h-[460px] p-6 rounded-2xl bg-card border-2 transition-all duration-300 hover:shadow-xl ${
            service.popular 
              ? 'border-primary shadow-lg shadow-primary/10' 
              : 'border-border hover:border-primary/30'
          }`}
        >
          {/* Popular Badge */}
          {service.popular && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
              <span className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-primary via-primary to-primary/80 text-primary-foreground shadow-xl shadow-primary/30">
                <Sparkles size={16} className="animate-pulse" />
                Most Popular
              </span>
            </div>
          )}

          {/* Category Icon Background */}
          <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <div className="w-5 h-5 rounded-lg bg-primary/20" />
          </div>

          <div className="flex-1 flex flex-col">
            <div className="mb-3">
              <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-secondary text-secondary-foreground capitalize">
                {service.category.replace('-', ' ')}
              </span>
            </div>
            
            <h3 className="font-display font-bold text-xl mb-3 text-foreground pr-10 line-clamp-2 min-h-[56px]">
              {service.name}
            </h3>
            <p className="text-muted-foreground text-sm mb-5 leading-relaxed line-clamp-2 min-h-[42px]">
              {service.shortDescription}
            </p>

            {/* Price Section */}
            <div className="mb-5 p-4 rounded-xl bg-secondary/60 border border-border/50">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                  {formatPrice(service.price)}
                </span>
                <span className="text-muted-foreground text-sm">one-time</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">No hidden fees • Unlimited revisions</p>
            </div>

            {/* Features List */}
            <ul className="space-y-2.5 mb-5 flex-1">
              {service.features.slice(0, 4).map((feature, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm">
                  <div className="w-5 h-5 rounded-full bg-success/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check size={12} className="text-success" />
                  </div>
                  <span className="text-foreground line-clamp-1">{feature}</span>
                </li>
              ))}
              {service.features.length > 4 && (
                <li className="text-sm text-primary font-semibold pl-7">
                  +{service.features.length - 4} more features
                </li>
              )}
            </ul>
          </div>

          {/* CTA Button */}
          <button
            onClick={() => setIsPaymentModalOpen(true)}
            className={`w-full py-3.5 px-5 rounded-xl font-semibold text-center flex items-center justify-center gap-2 transition-all duration-300 group mt-auto ${
              service.popular
                ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 hover:-translate-y-0.5'
                : 'bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground'
            }`}
          >
            Get Started
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        service={service}
      />
    </>
  );
};
