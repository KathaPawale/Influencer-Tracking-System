import { motion } from 'framer-motion';
import { Award, TrendingUp, Globe, Newspaper } from 'lucide-react';

const partners = [
  { name: 'Economic Times', abbr: 'ET', color: 'from-red-500 to-orange-500' },
  { name: 'YourStory', abbr: 'YS', color: 'from-blue-500 to-cyan-500' },
  { name: 'Inc42', abbr: 'I42', color: 'from-purple-500 to-pink-500' },
  { name: 'Shark Tank India', abbr: 'STI', color: 'from-yellow-500 to-orange-500' },
  { name: 'TechCrunch', abbr: 'TC', color: 'from-green-500 to-emerald-500' },
  { name: 'Business Standard', abbr: 'BS', color: 'from-indigo-500 to-blue-500' },
  { name: 'Entrepreneur', abbr: 'EN', color: 'from-pink-500 to-rose-500' },
  { name: 'VCCircle', abbr: 'VC', color: 'from-teal-500 to-cyan-500' },
];

const investors = [
  { name: 'Sequoia', type: 'VC', tier: 'top' },
  { name: 'Accel', type: 'VC', tier: 'top' },
  { name: 'Tiger Global', type: 'PE', tier: 'top' },
  { name: 'Blume Ventures', type: 'VC', tier: 'mid' },
  { name: 'Matrix Partners', type: 'VC', tier: 'mid' },
  { name: 'Elevation', type: 'VC', tier: 'mid' },
  { name: 'Peak XV', type: 'VC', tier: 'top' },
  { name: 'Nexus VP', type: 'VC', tier: 'mid' },
];

const stats = [
  { icon: Award, value: '₹500Cr+', label: 'Funds Raised' },
  { icon: TrendingUp, value: '200+', label: 'Startups Funded' },
  { icon: Globe, value: '50+', label: 'Investor Network' },
  { icon: Newspaper, value: '100+', label: 'Media Features' },
];

export const PartnerLogos = () => {
  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-background via-secondary/30 to-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mb-16"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="text-center p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-foreground mb-1">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Media Mentions */}
        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
              <Newspaper size={16} />
              FEATURED IN
            </span>
          </motion.div>
          
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6">
            {partners.map((partner, index) => (
              <motion.div
                key={partner.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="group cursor-default"
              >
                <div className="px-5 py-3 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${partner.color} flex items-center justify-center text-white text-xs font-bold shadow-lg`}>
                    {partner.abbr}
                  </div>
                  <span className="text-foreground font-medium text-sm hidden sm:block">
                    {partner.name}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Investor Network */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success text-sm font-semibold mb-4">
              <TrendingUp size={16} />
              OUR INVESTOR NETWORK INCLUDES
            </span>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We've helped startups connect with top-tier investors across India and globally
            </p>
          </motion.div>
          
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-5">
            {investors.map((investor, index) => (
              <motion.div
                key={investor.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -3, scale: 1.03 }}
                className={`px-6 py-3 rounded-full border-2 bg-card cursor-default transition-all duration-300 ${
                  investor.tier === 'top' 
                    ? 'border-primary/50 shadow-lg shadow-primary/10 hover:border-primary hover:shadow-xl hover:shadow-primary/20' 
                    : 'border-border hover:border-primary/30 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-3">
                  {investor.tier === 'top' && (
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  )}
                  <span className="font-semibold text-foreground">{investor.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    investor.type === 'PE' 
                      ? 'bg-orange-100 text-orange-600' 
                      : 'bg-primary/10 text-primary'
                  }`}>
                    {investor.type}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <p className="text-muted-foreground mb-4">Want to connect with these investors?</p>
            <a
              href="/services"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/20"
            >
              Explore Our Services
              <TrendingUp size={18} />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
