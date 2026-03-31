import { motion } from 'framer-motion';
import { Play, Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const videoTestimonials = [
  {
    id: 1,
    name: 'Vikram Sharma',
    role: 'Founder & CEO',
    company: 'CloudNine Tech',
    thumbnail: 'VS',
    color: 'from-blue-500 to-cyan-500',
    quote: 'Impactful Pitch helped us raise ₹30Cr in Series A. Their pitch deck was instrumental in closing our lead investor.',
    raised: '₹30Cr',
    industry: 'SaaS',
  },
  {
    id: 2,
    name: 'Ananya Desai',
    role: 'Co-founder',
    company: 'HealthFirst AI',
    thumbnail: 'AD',
    color: 'from-emerald-500 to-teal-500',
    quote: 'The team understood our complex healthcare AI model and translated it into a compelling story for investors.',
    raised: '₹15Cr',
    industry: 'HealthTech',
  },
  {
    id: 3,
    name: 'Rohit Kapoor',
    role: 'CEO',
    company: 'GreenMobility',
    thumbnail: 'RK',
    color: 'from-amber-500 to-orange-500',
    quote: 'From ideation to Series B, Impactful Pitch has been our go-to partner for all fundraising needs.',
    raised: '₹75Cr',
    industry: 'CleanTech',
  },
  {
    id: 4,
    name: 'Priya Menon',
    role: 'Founder',
    company: 'EduSpark',
    thumbnail: 'PM',
    color: 'from-violet-500 to-purple-500',
    quote: 'Their investor network is unmatched. Got meetings with 5 VCs within 2 weeks of pitch deck completion.',
    raised: '₹12Cr',
    industry: 'EdTech',
  },
];

export const VideoTestimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % videoTestimonials.length);
  };

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + videoTestimonials.length) % videoTestimonials.length);
  };

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-background via-secondary/20 to-background overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="badge-primary mb-3 inline-block">Testimonials</span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Hear From Our <span className="gradient-text">Success Stories</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              Watch founders share their journey from pitch to funded
            </p>
          </motion.div>
        </div>

        {/* Main Testimonial Display */}
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Video/Thumbnail Side */}
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="relative"
            >
              <div className={`aspect-video rounded-2xl bg-gradient-to-br ${videoTestimonials[activeIndex].color} flex items-center justify-center relative overflow-hidden group cursor-pointer`}>
                {/* Play Button Overlay */}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center shadow-xl z-10"
                >
                  <Play size={32} className="text-primary ml-1" fill="currentColor" />
                </motion.div>
                
                {/* Company Logo */}
                <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium">
                  {videoTestimonials[activeIndex].company}
                </div>

                {/* Raised Badge */}
                <div className="absolute bottom-4 right-4 px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm text-white">
                  <div className="text-xs opacity-80">Raised</div>
                  <div className="text-xl font-bold">{videoTestimonials[activeIndex].raised}</div>
                </div>
              </div>
            </motion.div>

            {/* Quote Side */}
            <motion.div
              key={`quote-${activeIndex}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Quote size={40} className="text-primary/20 mb-4" />
              
              <blockquote className="text-xl sm:text-2xl text-foreground font-medium leading-relaxed mb-6">
                "{videoTestimonials[activeIndex].quote}"
              </blockquote>

              <div className="flex items-center gap-4 mb-6">
                <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${videoTestimonials[activeIndex].color} flex items-center justify-center text-white font-bold text-lg`}>
                  {videoTestimonials[activeIndex].thumbnail}
                </div>
                <div>
                  <div className="font-semibold text-foreground text-lg">
                    {videoTestimonials[activeIndex].name}
                  </div>
                  <div className="text-muted-foreground">
                    {videoTestimonials[activeIndex].role}, {videoTestimonials[activeIndex].company}
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={18} className="text-accent fill-current" />
                ))}
                <span className="text-sm text-muted-foreground ml-2">{videoTestimonials[activeIndex].industry}</span>
              </div>

              {/* Navigation */}
              <div className="flex items-center gap-4">
                <button
                  onClick={prevSlide}
                  className="w-10 h-10 rounded-full border-2 border-border hover:border-primary hover:bg-primary/5 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="flex gap-2">
                  {videoTestimonials.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveIndex(idx)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'bg-primary w-8'
                          : 'bg-border hover:bg-primary/50'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={nextSlide}
                  className="w-10 h-10 rounded-full border-2 border-border hover:border-primary hover:bg-primary/5 flex items-center justify-center transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
