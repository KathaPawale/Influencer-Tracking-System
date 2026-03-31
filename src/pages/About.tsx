import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { 
  Target, Heart, Rocket, Users, Award, TrendingUp, 
  Lightbulb, Shield, Clock, Star, CheckCircle, ArrowRight,
  Building2, Briefcase, GraduationCap
} from 'lucide-react';

const values = [
  {
    icon: Target,
    title: 'Excellence',
    description: 'We deliver nothing less than exceptional quality in every pitch deck we create.'
  },
  {
    icon: Heart,
    title: 'Passion',
    description: 'We genuinely care about your success and treat your startup as our own.'
  },
  {
    icon: Shield,
    title: 'Integrity',
    description: 'Transparent pricing, honest feedback, and ethical business practices always.'
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    description: 'We stay ahead of trends to give your pitch a competitive edge.'
  }
];

const journey = [
  {
    year: '2019',
    title: 'The Beginning',
    description: 'Started with a vision to help startups communicate their ideas effectively.',
    icon: Rocket
  },
  {
    year: '2020',
    title: 'First 100 Clients',
    description: 'Reached our first milestone, helping startups raise over ₹50 Cr.',
    icon: Users
  },
  {
    year: '2022',
    title: 'Industry Recognition',
    description: 'Recognized as a top pitch deck agency with 95% client satisfaction.',
    icon: Award
  },
  {
    year: '2024',
    title: 'Global Expansion',
    description: 'Expanded services globally, helping startups across 15+ countries.',
    icon: Building2
  }
];



const features = [
  {
    icon: TrendingUp,
    title: 'Data-Driven Approach',
    description: 'We analyze successful pitches to craft decks that resonate with investors.'
  },
  {
    icon: Clock,
    title: '48-Hour Delivery',
    description: 'Fast turnaround without compromising on quality.'
  },
  {
    icon: Briefcase,
    title: 'Industry Expertise',
    description: 'Specialized knowledge across 50+ industry verticals.'
  },
  {
    icon: GraduationCap,
    title: 'Free Consultation',
    description: 'Get expert advice before you commit to any service.'
  }
];

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
              About Us
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-foreground mb-6">
              Empowering Startups to{' '}
              <span className="text-gradient">Tell Their Story</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              We're more than a pitch deck agency. We're your partners in turning 
              big ideas into funded realities.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-6">
                Our Story
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  It all started when our founder, Katha Pawale, witnessed countless brilliant 
                  startups fail to secure funding—not because their ideas weren't good, but because 
                  they couldn't communicate their vision effectively.
                </p>
                <p>
                  Having been on both sides of the table—as an entrepreneur seeking funding and 
                  later as an advisor to VCs—Katha understood exactly what investors look for. 
                  This insight became the foundation of Impactful Pitch.
                </p>
                <p>
                  Today, we've helped 500+ startups raise over ₹200 Crores in funding, and we're 
                  just getting started. Our mission is simple: ensure no great idea goes unfunded 
                  due to a poor presentation.
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 p-8 flex items-center justify-center">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-background rounded-xl p-6 shadow-lg text-center">
                    <div className="text-3xl font-bold text-primary">500+</div>
                    <div className="text-sm text-muted-foreground">Startups Helped</div>
                  </div>
                  <div className="bg-background rounded-xl p-6 shadow-lg text-center">
                    <div className="text-3xl font-bold text-primary">₹200Cr+</div>
                    <div className="text-sm text-muted-foreground">Funds Raised</div>
                  </div>
                  <div className="bg-background rounded-xl p-6 shadow-lg text-center">
                    <div className="text-3xl font-bold text-primary">95%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="bg-background rounded-xl p-6 shadow-lg text-center">
                    <div className="text-3xl font-bold text-primary">15+</div>
                    <div className="text-sm text-muted-foreground">Countries</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Values Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-4">
              Our Values
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <value.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{value.title}</h3>
                <p className="text-muted-foreground text-sm">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Journey Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-4">
              Our Journey
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From a small idea to a global impact
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border hidden sm:block" />
              
              {journey.map((milestone, index) => (
                <motion.div
                  key={milestone.year}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="relative flex gap-6 mb-8 last:mb-0"
                >
                  <div className="hidden sm:flex flex-shrink-0 w-16 h-16 rounded-full bg-primary text-primary-foreground items-center justify-center font-bold z-10">
                    {milestone.year}
                  </div>
                  <div className="flex-1 p-6 rounded-2xl bg-card border border-border hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                      <milestone.icon className="w-5 h-5 text-primary" />
                      <h3 className="text-xl font-semibold text-foreground">{milestone.title}</h3>
                    </div>
                    <span className="sm:hidden text-sm text-primary font-medium">{milestone.year}</span>
                    <p className="text-muted-foreground mt-2">{milestone.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>



      {/* Why Choose Us Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
              Why Choose Us
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-4">
              Features That Set Us Apart
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We combine expertise, speed, and connections to maximize your success
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative p-6 rounded-2xl bg-card border-2 border-border overflow-hidden group hover:border-primary hover:shadow-xl hover:shadow-primary/10 transition-all duration-300"
              >
                {/* Top gradient line - always visible */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
                
                {/* Corner accent */}
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-primary/5 rounded-full blur-xl group-hover:bg-primary/10 transition-colors" />
                
                <div className="relative">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-5 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                    <feature.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                </div>
                
                {/* Bottom border accent on hover */}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-6">
              Ready to Transform Your Pitch?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join 500+ successful startups who trusted us with their fundraising journey.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/services" className="btn-hero inline-flex items-center justify-center gap-2">
                Explore Services
                <ArrowRight className="w-5 h-5" />
              </a>
              <a 
                href="/contact" 
                className="px-8 py-3 rounded-xl border border-border font-medium hover:bg-secondary transition-colors"
              >
                Get Free Consultation
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
