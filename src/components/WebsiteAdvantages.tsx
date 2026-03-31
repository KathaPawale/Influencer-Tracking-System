import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  Zap,
  Users,
  TrendingUp,
  Shield,
  Award,
  Smartphone,
  BarChart3,
  Lightbulb,
  Clock,
  Lock,
  Handshake,
} from 'lucide-react';

/**
 * Website Advantages Component
 * Showcases why our platform is the best choice
 */
export const WebsiteAdvantages: React.FC = () => {
  const advantages = [
    {
      icon: Zap,
      title: 'Lightning Fast Implementation',
      description: 'Get started in hours, not weeks. Our streamlined process gets you fundraising immediately.',
      color: 'text-yellow-600 bg-yellow-50',
    },
    {
      icon: Users,
      title: 'Expert Team of Investors',
      description: 'Our founding team has raised over $100M+ in capital. We know what investors want to see.',
      color: 'text-blue-600 bg-blue-50',
    },
    {
      icon: TrendingUp,
      title: 'Proven Track Record',
      description: 'Over 500+ startups have successfully raised using our methodology. Join the winners.',
      color: 'text-green-600 bg-green-50',
    },
    {
      icon: Shield,
      title: 'Complete Data Security',
      description: 'Bank-level encryption for all sensitive information. Your business details stay private.',
      color: 'text-red-600 bg-red-50',
    },
    {
      icon: Award,
      title: 'Industry Recognition',
      description: 'Featured in YCombinator, TechCrunch, and Forbes. Trusted by top-tier investors.',
      color: 'text-purple-600 bg-purple-50',
    },
    {
      icon: Smartphone,
      title: 'Mobile-Friendly Platform',
      description: 'Access your pitch deck and metrics anytime, anywhere. Perfect on any device.',
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      icon: BarChart3,
      title: 'Real-Time Analytics',
      description: 'Track investor engagement with detailed analytics. Know who\'s interested instantly.',
      color: 'text-orange-600 bg-orange-50',
    },
    {
      icon: Lightbulb,
      title: 'AI-Powered Insights',
      description: 'Machine learning recommendations to improve your pitch. Get smarter, not just harder.',
      color: 'text-cyan-600 bg-cyan-50',
    },
    {
      icon: Clock,
      title: '24/7 Support',
      description: 'Round-the-clock support team ready to help. We\'re here when you need us.',
      color: 'text-pink-600 bg-pink-50',
    },
    {
      icon: Lock,
      title: 'Secure Investor Network',
      description: 'Verified investor database with vetted profiles. Quality over quantity always.',
      color: 'text-teal-600 bg-teal-50',
    },
    {
      icon: Handshake,
      title: 'Direct Investor Access',
      description: 'Direct connection with decision-makers. No middlemen, just you and investors.',
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      icon: CheckCircle2,
      title: 'Money-Back Guarantee',
      description: 'Unsatisfied? We\'ll refund 100%. Your success is our success.',
      color: 'text-lime-600 bg-lime-50',
    },
  ];

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge className="bg-blue-100 text-blue-700 mb-4 inline-block">Why Choose Us</Badge>
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Why We Are the <span className="gradient-text">Best Choice</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We provide everything you need to create a winning pitch, connect with investors, and secure funding.
            Here's why thousands of founders trust us.
          </p>
        </div>

        {/* Advantages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {advantages.map((advantage, index) => {
            const Icon = advantage.icon;
            return (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div
                    className={`w-14 h-14 rounded-lg ${advantage.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="w-7 h-7" />
                  </div>
                  <CardTitle className="text-lg">{advantage.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {advantage.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Key Stats */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 sm:p-12 text-white mb-16">
          <h3 className="text-3xl font-bold mb-8">By The Numbers</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="text-4xl font-bold mb-2">500+</p>
              <p className="text-blue-100">Startups Funded</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">$2.5B+</p>
              <p className="text-blue-100">Capital Raised</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">95%</p>
              <p className="text-blue-100">Success Rate</p>
            </div>
            <div>
              <p className="text-4xl font-bold mb-2">48h</p>
              <p className="text-blue-100">Avg. First Investor</p>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-blue-600" />
                What's Included
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Professional pitch deck creation</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Financial modeling & projections</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Business valuation report</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">One-on-one consulting sessions</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Investor database access</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Mock pitch sessions</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-200 bg-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-6 h-6 text-purple-600" />
                Our Promise
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">100% satisfaction guarantee or your money back</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Transparent pricing with zero hidden fees</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Unlimited revisions until you're happy</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Lifetime updates to your materials</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Priority support from our expert team</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">Join our exclusive founder community</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default WebsiteAdvantages;
