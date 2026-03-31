import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Phone, Calendar, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CTABannerProps {
  variant?: 'primary' | 'gradient' | 'minimal';
}

export const CTABanner = ({ variant = 'primary' }: CTABannerProps) => {
  if (variant === 'gradient') {
    return (
      <section className="py-16 sm:py-20 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.2) 0%, transparent 50%)',
          }} />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white/90 text-sm mb-6">
              <Sparkles size={14} />
              Limited Time: 20% Off All Services
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              Ready to Get Funded?
            </h2>
            <p className="text-white/80 text-lg max-w-2xl mx-auto mb-8">
              Join 200+ startups who've raised over ₹500Cr with our help. Your fundraising journey starts here.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://calendly.com/teamnikhilparmar/20min"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg bg-white text-primary shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
              >
                <Calendar size={20} />
                Book Free Strategy Call
              </a>
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg bg-white/10 text-white border-2 border-white/30 hover:bg-white/20 transition-all duration-300"
              >
                Explore Services
                <ArrowRight size={20} />
              </Link>
            </div>

            <div className="flex items-center justify-center gap-6 mt-8 text-white/70 text-sm">
              <div className="flex items-center gap-2">
                <Phone size={14} />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle size={14} />
                <span>WhatsApp Available</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  if (variant === 'minimal') {
    return (
      <section className="py-12 sm:py-16 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-center justify-between gap-6"
          >
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground mb-1">
                Need help with your pitch?
              </h3>
              <p className="text-muted-foreground">
                Get a free 20-minute consultation with our experts.
              </p>
            </div>
            <a
              href="https://calendly.com/teamnikhilparmar/20min"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-primary text-primary-foreground hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex-shrink-0"
            >
              Schedule Call
              <ArrowRight size={18} />
            </a>
          </motion.div>
        </div>
      </section>
    );
  }

  // Primary variant (default)
  return (
    <section className="py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/95 to-foreground" />
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-96 h-96 bg-primary rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative p-8 sm:p-12 lg:p-16 text-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/20 text-primary text-sm font-medium mb-6">
              <Sparkles size={14} />
              Start Your Journey Today
            </span>

            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-background mb-4">
              Transform Your Startup's Future
            </h2>
            <p className="text-background/70 text-lg max-w-2xl mx-auto mb-8">
              Don't let a poor pitch hold you back. Join hundreds of founders who've secured funding with our help.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                Explore Services
                <ArrowRight size={20} />
              </Link>
              <a
                href="https://calendly.com/teamnikhilparmar/20min"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg bg-background/10 text-background border-2 border-background/30 hover:bg-background/20 transition-all duration-300"
              >
                <Calendar size={20} />
                Free Consultation
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
