import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';

const portfolioItems = [
  { name: 'WiseLife', description: 'Smart home automation startup', raised: '₹1.5 Cr', show: 'Shark Tank S1' },
  { name: 'Motion Automotive', description: 'Electric vehicle technology', raised: '₹3 Cr', show: 'Shark Tank S2' },
  { name: 'Zoivane Pets', description: 'Premium pet care products', raised: '₹75 L', show: 'Shark Tank S1' },
  { name: '7 Ring', description: 'Smart jewelry technology', raised: '₹1 Cr', show: 'Shark Tank S2' },
  { name: 'SneakInn', description: 'Sneaker customization platform', raised: '₹50 L', show: 'Shark Tank S2' },
  { name: 'TechStartup X', description: 'AI-powered analytics', raised: '₹5 Cr', show: 'Series A' },
];

const Portfolio = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="pt-24 sm:pt-32 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-16"
          >
            <span className="badge-accent mb-4 inline-block">Our Portfolio</span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 sm:mb-6">
              Startups We've <span className="gradient-text">Helped Grow</span>
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg px-4">
              From Shark Tank winners to Series A funded startups, 
              our clients have raised over ₹500 crores collectively.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {portfolioItems.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 sm:p-8 hover:shadow-xl transition-all duration-300"
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 sm:mb-6">
                  <span className="font-display font-bold text-xl sm:text-2xl text-primary">
                    {item.name.charAt(0)}
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-foreground mb-2">{item.name}</h3>
                <p className="text-muted-foreground text-sm mb-4">{item.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div>
                    <div className="text-xs text-muted-foreground">Raised</div>
                    <div className="font-semibold text-success text-sm sm:text-base">{item.raised}</div>
                  </div>
                  <span className="badge-primary text-xs">{item.show}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Portfolio;
