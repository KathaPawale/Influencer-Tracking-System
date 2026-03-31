import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Linkedin, Twitter, Instagram } from 'lucide-react';
import logo from '@/assets/ImpactfulPitchLogo.svg';

export const Footer = () => {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-0 mb-6">
              {/* Professional Logo - Takes full width, no need for text alongside */}
              <img 
                src={logo} 
                alt="Impactful Pitch - Bringing Impact to your Pitch" 
                className="h-20 w-auto object-contain"
              />
            </div>
            <p className="text-background/70 mb-6 text-sm leading-relaxed">
              Helping startups craft compelling stories and secure the funding they deserve.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 rounded-lg bg-background/10 hover:bg-primary transition-colors">
                <Linkedin size={18} />
              </a>
              <a href="#" className="p-2 rounded-lg bg-background/10 hover:bg-primary transition-colors">
                <Twitter size={18} />
              </a>
              <a href="#" className="p-2 rounded-lg bg-background/10 hover:bg-primary transition-colors">
                <Instagram size={18} />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Services</h4>
            <ul className="space-y-3">
              <li><Link to="/services" className="text-background/70 hover:text-primary transition-colors text-sm">Pitch Deck Creation</Link></li>
              <li><Link to="/services" className="text-background/70 hover:text-primary transition-colors text-sm">Financial Modeling</Link></li>
              <li><Link to="/services" className="text-background/70 hover:text-primary transition-colors text-sm">Business Valuation</Link></li>
              <li><Link to="/services" className="text-background/70 hover:text-primary transition-colors text-sm">Investor Connect</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Company</h4>
            <ul className="space-y-3">
              <li><Link to="/" className="text-background/70 hover:text-primary transition-colors text-sm">About Us</Link></li>
              <li><Link to="/portfolio" className="text-background/70 hover:text-primary transition-colors text-sm">Portfolio</Link></li>
              <li><Link to="/contact" className="text-background/70 hover:text-primary transition-colors text-sm">Contact</Link></li>
              <li><a href="#" className="text-background/70 hover:text-primary transition-colors text-sm">Terms & Privacy</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-lg mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-background/70 text-sm">
                <Mail size={16} className="flex-shrink-0" />
                <span>hello@impactfulpitch.com</span>
              </li>
              <li className="flex items-center gap-3 text-background/70 text-sm">
                <Phone size={16} className="flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-3 text-background/70 text-sm">
                <MapPin size={16} className="flex-shrink-0 mt-0.5" />
                <span>Mumbai, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/10 mt-12 pt-8 text-center">
          <p className="text-background/50 text-sm">
            © {new Date().getFullYear()} Impactful Pitch Global. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
