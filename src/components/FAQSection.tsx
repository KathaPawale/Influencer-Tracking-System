import { motion } from 'framer-motion';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'How long does it take to create a pitch deck?',
    answer: 'Our standard turnaround time is 7-10 business days for a complete pitch deck. For urgent requirements, we offer express delivery in 3-5 days at an additional cost.',
  },
  {
    question: 'What information do you need from me to get started?',
    answer: 'We need your business overview, problem statement, solution, market size, business model, team details, and any existing financial data. We provide a comprehensive questionnaire to make this process easy.',
  },
  {
    question: 'Do you offer revisions?',
    answer: 'Yes! All our packages include unlimited revisions until you are 100% satisfied. We work closely with you to ensure the final deck perfectly represents your vision.',
  },
  {
    question: 'Can you help with investor introductions?',
    answer: 'Absolutely! We have a network of 200+ active investors including VCs, Angel Investors, and Family Offices. Our premium packages include direct investor introductions.',
  },
  {
    question: 'What industries do you specialize in?',
    answer: 'We have experience across 50+ industries including FinTech, HealthTech, EdTech, SaaS, E-commerce, AgriTech, and more. Our team includes specialists for each major vertical.',
  },
  {
    question: 'Do you provide financial modeling services?',
    answer: 'Yes, we create detailed financial models including revenue projections, unit economics, funding requirements, and use of funds. This is included in our Growth and Premium packages.',
  },
];

export const FAQSection = () => {
  return (
    <section className="py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-2 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4">
            FAQ
          </span>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about our services
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-2 border-border rounded-xl px-6 data-[state=open]:border-primary/50 data-[state=open]:bg-primary/5 transition-all duration-300"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:text-primary py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};
