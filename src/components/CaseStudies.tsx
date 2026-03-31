import { motion } from 'framer-motion';
import { ArrowRight, TrendingUp, Users, DollarSign, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const caseStudies = [
  {
    id: 1,
    company: 'TechVista AI',
    industry: 'Artificial Intelligence',
    logo: 'TV',
    color: 'from-violet-500 to-purple-600',
    challenge: 'Needed to raise Series A funding to scale their AI platform.',
    solution: 'Complete pitch deck redesign, financial modeling, and investor introductions.',
    results: {
      raised: '₹25Cr',
      timeline: '3 months',
      investors: '4 VCs',
      valuation: '₹100Cr',
    },
    quote: 'Impactful Pitch transformed our fundraising approach. Their deck got us meetings with top-tier VCs within weeks.',
    founder: 'Arjun Mehta, CEO',
  },
  {
    id: 2,
    company: 'GreenLeaf Organic',
    industry: 'AgriTech',
    logo: 'GL',
    color: 'from-emerald-500 to-green-600',
    challenge: 'First-time founders struggling to articulate their D2C model to investors.',
    solution: 'End-to-end fundraising support including pitch deck, valuation, and mock pitches.',
    results: {
      raised: '₹8Cr',
      timeline: '6 weeks',
      investors: '2 Angels + 1 VC',
      valuation: '₹40Cr',
    },
    quote: 'From confused founders to funded founders in just 6 weeks. The team really understands the Indian startup ecosystem.',
    founder: 'Priya Sharma, Co-founder',
  },
  {
    id: 3,
    company: 'FinStack Pro',
    industry: 'FinTech',
    logo: 'FS',
    color: 'from-blue-500 to-cyan-600',
    challenge: 'Complex B2B SaaS model that was hard to explain to generalist investors.',
    solution: 'Simplified narrative, clear unit economics presentation, and targeted investor matching.',
    results: {
      raised: '₹50Cr',
      timeline: '4 months',
      investors: '2 VCs + Strategic',
      valuation: '₹250Cr',
    },
    quote: 'They helped us tell our story in a way that resonated. The investor connections were invaluable.',
    founder: 'Rahul Verma, Founder',
  },
];

export const CaseStudies = () => {
  return (
    <section className="py-16 sm:py-24 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="badge-primary mb-3 inline-block">Case Studies</span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Real Results, <span className="gradient-text">Real Impact</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              See how we've helped startups across industries secure funding and accelerate growth
            </p>
          </motion.div>
        </div>

        {/* Case Study Cards */}
        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
          {caseStudies.map((study, index) => (
            <motion.div
              key={study.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15, duration: 0.5 }}
              className="group"
            >
              <div className="h-full p-6 sm:p-8 rounded-2xl border-2 border-border bg-card hover:border-primary/30 hover:shadow-xl transition-all duration-300">
                {/* Header */}
                <div className="flex items-start gap-4 mb-6">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${study.color} flex items-center justify-center text-white font-bold text-lg`}>
                    {study.logo}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-foreground">{study.company}</h3>
                    <span className="text-sm text-muted-foreground">{study.industry}</span>
                  </div>
                </div>

                {/* Challenge & Solution */}
                <div className="space-y-4 mb-6">
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Challenge</div>
                    <p className="text-sm text-foreground">{study.challenge}</p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Solution</div>
                    <p className="text-sm text-foreground">{study.solution}</p>
                  </div>
                </div>

                {/* Results Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="p-3 rounded-lg bg-success/5 border border-success/20">
                    <DollarSign size={14} className="text-success mb-1" />
                    <div className="text-lg font-bold text-foreground">{study.results.raised}</div>
                    <div className="text-xs text-muted-foreground">Raised</div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <Calendar size={14} className="text-primary mb-1" />
                    <div className="text-lg font-bold text-foreground">{study.results.timeline}</div>
                    <div className="text-xs text-muted-foreground">Timeline</div>
                  </div>
                  <div className="p-3 rounded-lg bg-accent/5 border border-accent/20">
                    <Users size={14} className="text-accent mb-1" />
                    <div className="text-lg font-bold text-foreground">{study.results.investors}</div>
                    <div className="text-xs text-muted-foreground">Investors</div>
                  </div>
                  <div className="p-3 rounded-lg bg-violet-500/5 border border-violet-500/20">
                    <TrendingUp size={14} className="text-violet-500 mb-1" />
                    <div className="text-lg font-bold text-foreground">{study.results.valuation}</div>
                    <div className="text-xs text-muted-foreground">Valuation</div>
                  </div>
                </div>

                {/* Quote */}
                <div className="p-4 rounded-xl bg-secondary/50 border border-border">
                  <p className="text-sm text-foreground italic mb-2">"{study.quote}"</p>
                  <p className="text-xs text-muted-foreground font-medium">— {study.founder}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="text-center mt-10 sm:mt-12"
        >
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:underline"
          >
            View More Success Stories
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
