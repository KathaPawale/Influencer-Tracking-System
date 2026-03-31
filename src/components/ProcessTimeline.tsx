import { motion } from 'framer-motion';
import { FileSearch, Palette, BarChart3, Users, Rocket, CheckCircle2 } from 'lucide-react';

const timelineSteps = [
  {
    icon: FileSearch,
    title: 'Discovery Call',
    duration: 'Day 1',
    description: 'We understand your business, goals, and target investors',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Palette,
    title: 'Story & Design',
    duration: 'Day 2-4',
    description: 'Craft compelling narrative and stunning visuals',
    color: 'from-violet-500 to-purple-500',
  },
  {
    icon: BarChart3,
    title: 'Financial Model',
    duration: 'Day 3-5',
    description: 'Build robust projections and unit economics',
    color: 'from-emerald-500 to-green-500',
  },
  {
    icon: Users,
    title: 'Review & Refine',
    duration: 'Day 5-6',
    description: 'Iterate based on your feedback until perfect',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: Rocket,
    title: 'Investor Prep',
    duration: 'Day 6-7',
    description: 'Mock pitches and investor matching',
    color: 'from-pink-500 to-rose-500',
  },
  {
    icon: CheckCircle2,
    title: 'Launch Ready',
    duration: 'Day 7',
    description: 'Start your fundraising journey with confidence',
    color: 'from-primary to-primary/80',
  },
];

export const ProcessTimeline = () => {
  return (
    <section className="py-16 sm:py-24 bg-secondary/30 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="badge-primary mb-3 inline-block">Our Process</span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              From Idea to <span className="gradient-text">Investor-Ready</span> in 7 Days
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              Our streamlined process ensures you're fundraising faster than ever
            </p>
          </motion.div>
        </div>

        {/* Timeline */}
        <div className="relative max-w-5xl mx-auto">
          {/* Timeline Line */}
          <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-0.5 bg-border sm:-translate-x-1/2" />

          {timelineSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className={`relative flex items-center gap-4 sm:gap-8 mb-8 sm:mb-12 ${
                index % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'
              }`}
            >
              {/* Content Card */}
              <div className={`flex-1 ml-12 sm:ml-0 ${index % 2 === 0 ? 'sm:text-right' : 'sm:text-left'}`}>
                <div className={`inline-block p-6 rounded-2xl border-2 border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300 ${
                  index % 2 === 0 ? 'sm:mr-8' : 'sm:ml-8'
                }`}>
                  <div className={`flex items-center gap-3 mb-2 ${index % 2 === 0 ? 'sm:justify-end' : ''}`}>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full bg-gradient-to-r ${step.color} text-white`}>
                      {step.duration}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-foreground mb-1">{step.title}</h3>
                  <p className="text-muted-foreground text-sm">{step.description}</p>
                </div>
              </div>

              {/* Timeline Node */}
              <div className="absolute left-4 sm:left-1/2 sm:-translate-x-1/2 flex-shrink-0">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                  <step.icon size={16} className="text-white" />
                </div>
              </div>

              {/* Spacer for alternating layout */}
              <div className="hidden sm:block flex-1" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
