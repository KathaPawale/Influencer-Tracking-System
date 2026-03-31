import { motion } from 'framer-motion';
import { Trophy, Target, Briefcase, Globe, TrendingUp, Users, Star, Award } from 'lucide-react';

const achievements = [
  {
    icon: Target,
    value: '95%',
    label: 'Success Rate',
    description: 'Of our clients secured funding',
  },
  {
    icon: Globe,
    value: '50+',
    label: 'Cities Covered',
    description: 'Pan-India presence',
  },
];

const highlights = [
  { icon: Star, text: 'Featured on Shark Tank India', color: 'from-amber-500 to-orange-600' },
  { icon: Award, text: 'Top Rated on Clutch & G2', color: 'from-primary to-primary/80' },
  { icon: TrendingUp, text: '10x Average ROI', color: 'from-emerald-500 to-green-600' },
  { icon: Users, text: '200+ Active Investors', color: 'from-violet-500 to-purple-600' },
];

export const AchievementShowcase = () => {
  return (
    <section className="py-16 sm:py-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/50 via-transparent to-secondary/30" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="badge-accent mb-3 inline-block">Our Track Record</span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Numbers That <span className="gradient-text">Speak Volumes</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              Years of experience helping startups transform their vision into funded reality
            </p>
          </motion.div>
        </div>

        {/* Achievement Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
          {achievements.map((achievement, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="group relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative p-6 sm:p-8 rounded-2xl border-2 border-border bg-card hover:border-primary/30 transition-all duration-300 h-full">
                {/* Icon */}
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <achievement.icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
                </div>
                
                {/* Value */}
                <div className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-1">
                  {achievement.value}
                </div>
                
                {/* Label */}
                <div className="font-semibold text-foreground mb-1 text-sm sm:text-base">
                  {achievement.label}
                </div>
                
                {/* Description */}
                <div className="text-muted-foreground text-xs sm:text-sm">
                  {achievement.description}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Highlight Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap justify-center gap-3 sm:gap-4"
        >
          {highlights.map((highlight, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05, y: -2 }}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r ${highlight.color} text-white text-xs sm:text-sm font-medium shadow-lg cursor-default`}
            >
              <highlight.icon size={14} className="sm:w-4 sm:h-4" />
              {highlight.text}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
