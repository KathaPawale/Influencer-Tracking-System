import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ServiceBoxes } from '@/components/ServiceBoxes';

const Services = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="pt-24 sm:pt-32 pb-12 sm:pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-16"
          >
            <span className="badge-primary mb-4 inline-block">Our Services</span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 sm:mb-6">
              Fundraising Services <span className="gradient-text">Designed for Success</span>
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg px-4">
              Choose from our range of services to accelerate your startup journey. 
              Each service is crafted to maximize your chances of securing funding.
            </p>
          </motion.div>

          {/* Services Using Box Layout */}
          <ServiceBoxes />

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 sm:mt-24 max-w-3xl mx-auto"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>

            <div className="space-y-4 sm:space-y-6">
              {[
                {
                  q: 'How long does it take to create a pitch deck?',
                  a: 'Our standard pitch deck takes 7-10 business days. Premium packages may take 10-14 days due to the additional deliverables.',
                },
                {
                  q: 'Do you offer refunds?',
                  a: 'Yes, we offer a 100% satisfaction guarantee. If you\'re not happy with the first draft, we\'ll work with you until you are or provide a full refund.',
                },
                {
                  q: 'Can I use a coupon code?',
                  a: 'Absolutely! Enter your coupon code at checkout to apply the discount. Coupon codes can provide up to 50% off our services.',
                },
                {
                  q: 'How do I get started?',
                  a: 'Simply select a service, complete the checkout, and we\'ll send you a questionnaire to get started. Our team will be in touch within 24 hours.',
                },
              ].map((faq, i) => (
                <div key={i} className="glass-card p-5 sm:p-6">
                  <h3 className="font-semibold text-foreground mb-2 text-sm sm:text-base">{faq.q}</h3>
                  <p className="text-muted-foreground text-sm">{faq.a}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Services;
