import { motion } from 'framer-motion';

const clients = [
  { name: 'TechCorp', initial: 'TC' },
  { name: 'InnovateLabs', initial: 'IL' },
  { name: 'GrowthX', initial: 'GX' },
  { name: 'FundFlow', initial: 'FF' },
  { name: 'StartupHub', initial: 'SH' },
  { name: 'VentureOne', initial: 'V1' },
  { name: 'ScaleUp', initial: 'SU' },
  { name: 'NextGen', initial: 'NG' },
];

export const ClientLogos = () => {
  return (
    <section className="py-12 sm:py-16 border-y border-border/50 bg-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <p className="text-center text-muted-foreground text-sm font-medium uppercase tracking-wider">
          Trusted by Leading Startups
        </p>
      </div>
      
      <div className="relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 bg-gradient-to-l from-background to-transparent z-10" />
        
        <motion.div
          className="flex gap-8 sm:gap-12"
          animate={{ x: [0, -800] }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: 'loop',
              duration: 20,
              ease: 'linear',
            },
          }}
        >
          {[...clients, ...clients, ...clients].map((client, i) => (
            <div
              key={i}
              className="flex-shrink-0 flex items-center gap-3 px-6 py-3 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                {client.initial}
              </div>
              <span className="text-foreground font-medium whitespace-nowrap">{client.name}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
