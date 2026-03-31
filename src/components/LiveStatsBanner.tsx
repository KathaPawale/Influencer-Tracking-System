import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { TrendingUp, Users, Building2, IndianRupee, Clock, Zap } from 'lucide-react';

const liveStats = [
  { icon: TrendingUp, label: 'Funds Raised Today', baseValue: 50000000, increment: 150000, suffix: '₹', format: 'currency' },
  { icon: Users, label: 'Active Founders', baseValue: 127, increment: 0, suffix: '', format: 'number' },
  { icon: Building2, label: 'Investor Meetings This Week', baseValue: 45, increment: 0, suffix: '', format: 'number' },
  { icon: IndianRupee, label: 'Avg. Ticket Size', baseValue: 5000000, increment: 0, suffix: '₹', format: 'currency' },
  { icon: Clock, label: 'Hours to First Draft', baseValue: 48, increment: 0, suffix: 'hrs', format: 'simple' },
  { icon: Zap, label: 'Projects Delivered', baseValue: 847, increment: 0, suffix: '+', format: 'simple' },
];

const formatNumber = (value: number, format: string) => {
  if (format === 'currency') {
    if (value >= 10000000) {
      return `${(value / 10000000).toFixed(1)}Cr`;
    } else if (value >= 100000) {
      return `${(value / 100000).toFixed(1)}L`;
    }
    return value.toLocaleString('en-IN');
  }
  return value.toString();
};

export const LiveStatsBanner = () => {
  const [stats, setStats] = useState(liveStats.map(s => s.baseValue));

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => prev.map((val, idx) => {
        if (liveStats[idx].increment > 0) {
          return val + Math.floor(Math.random() * liveStats[idx].increment);
        }
        return val;
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-4 bg-gradient-to-r from-primary via-primary/90 to-primary overflow-hidden relative">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(255,255,255,0.1) 50px, rgba(255,255,255,0.1) 51px)',
        }} />
      </div>

      <div className="container mx-auto px-4">
        <motion.div
          className="flex gap-8 sm:gap-12"
          animate={{ x: [0, -1200] }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: "loop",
              duration: 25,
              ease: "linear",
            },
          }}
        >
          {/* Double the stats for seamless loop */}
          {[...liveStats, ...liveStats].map((stat, index) => (
            <div
              key={index}
              className="flex items-center gap-3 flex-shrink-0 text-primary-foreground"
            >
              <stat.icon size={18} className="opacity-80" />
              <div className="flex items-baseline gap-2">
                <span className="font-bold text-lg whitespace-nowrap">
                  {stat.suffix === '₹' && '₹'}
                  {formatNumber(stats[index % liveStats.length], stat.format)}
                  {stat.suffix !== '₹' && stat.suffix}
                </span>
                <span className="text-sm opacity-80 whitespace-nowrap">{stat.label}</span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
