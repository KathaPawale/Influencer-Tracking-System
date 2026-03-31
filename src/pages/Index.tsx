import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, Award, FileText, PresentationIcon, Handshake, Rocket } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ServiceCard } from '@/components/ServiceCard';
import { FloatingParticles } from '@/components/FloatingParticles';
import { ClientLogos } from '@/components/ClientLogos';
import { FAQSection } from '@/components/FAQSection';
import { NewsletterSection } from '@/components/NewsletterSection';

import { AchievementShowcase } from '@/components/AchievementShowcase';
import { LiveStatsBanner } from '@/components/LiveStatsBanner';
import { PartnerLogos } from '@/components/PartnerLogos';
import { ProcessTimeline } from '@/components/ProcessTimeline';
import { ServiceBoxes } from '@/components/ServiceBoxes';

const stats = [
  { icon: TrendingUp, value: '₹500Cr+', label: 'Funds Raised' },
  { icon: Users, value: '200+', label: 'Startups Helped' },
  { icon: Award, value: '15+', label: 'Shark Tank Clients' },
];

const steps = [
  {
    step: '01',
    icon: FileText,
    title: 'Share Your Vision',
    description: 'Tell us about your startup, goals, and funding requirements through a quick consultation call.',
  },
  {
    step: '02',
    icon: PresentationIcon,
    title: 'We Craft Your Story',
    description: 'Our experts create a compelling pitch deck, financial model, and valuation report tailored to investors.',
  },
  {
    step: '03',
    icon: Handshake,
    title: 'Connect with Investors',
    description: 'We introduce you to our network of 200+ VCs, Angels, and Family Offices actively looking to invest.',
  },
  {
    step: '04',
    icon: Rocket,
    title: 'Close Your Round',
    description: 'Get funded! We support you through negotiations and due diligence until the deal is done.',
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="pt-24 sm:pt-32 pb-12 sm:pb-20 relative overflow-hidden">
        <FloatingParticles />
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 to-transparent" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="badge-primary mb-4 inline-block">Trusted by 200+ Startups</span>
              
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-4 sm:mb-6 leading-tight">
                Impactful Acceleration{' '}
                <br className="hidden sm:block" />
                for your{' '}
                <span className="gradient-text">Fund Raising Needs</span>
              </h1>
              
              <p className="text-lg sm:text-xl text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed px-4">
                From pitch decks to investor connections, we provide end-to-end support, 
                ensuring your story captivates investors and secures funding.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
                <Link to="/services" className="btn-hero inline-flex items-center justify-center gap-2">
                  Explore Services
                  <ArrowRight size={20} />
                </Link>
                <a 
                  href="https://calendly.com/teamnikhilparmar/20min" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold text-base sm:text-lg border-2 border-border hover:border-primary hover:bg-primary/5 transition-all duration-300 text-center"
                >
                  Schedule a Call
                </a>
              </div>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-12 sm:mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-3xl mx-auto"
          >
            {stats.map((stat, index) => (
              <div key={index} className="stat-card text-center">
                <stat.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                <div className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                <div className="text-muted-foreground text-sm">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>



      {/* Client Logos */}
      <ClientLogos />

      {/* Service Boxes - Clean minimal design */}
      <ServiceBoxes />

      {/* How It Works - Steps Section */}
      <section className="py-16 sm:py-24 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <span className="badge-accent mb-3 inline-block">Simple Process</span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              Our streamlined 4-step process takes you from idea to funded startup
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
                className="relative"
              >
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[60%] w-full h-0.5 bg-gradient-to-r from-primary/50 to-primary/10" />
                )}
                
                <div className="glass-card p-6 sm:p-8 text-center relative z-10 h-full">
                  {/* Step Number */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                    Step {step.step}
                  </div>
                  
                  {/* Icon */}
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <step.icon className="w-8 h-8 text-primary" />
                  </div>
                  
                  <h3 className="font-display text-lg sm:text-xl font-bold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Timeline */}
      <ProcessTimeline />



      {/* FAQ Section */}
      <FAQSection />

      {/* Newsletter Section */}
      <NewsletterSection />



      <Footer />
    </div>
  );
};

export default Index;
