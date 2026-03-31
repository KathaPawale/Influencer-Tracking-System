import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import Portfolio from "./pages/Portfolio";
import Contact from "./pages/Contact";
import { AdminLayout } from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminSales from "./pages/admin/Sales";
import AdminInfluencers from "./pages/admin/Influencers";
import AdminCommissions from "./pages/admin/Commissions";
import AdminServices from "./pages/admin/Services";
import AdminCoupons from "./pages/admin/Coupons";
import AdminSettings from "./pages/admin/Settings";
import AdminAccess from "./pages/admin/AdminAccess";
import NotFound from "./pages/NotFound";
import { useEffect } from "react";
import { captureReferral } from "./lib/referralStore";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    captureReferral();
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/checkout/success" element={<PaymentSuccess />} />
          <Route path="/checkout/:serviceId" element={<Checkout />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/contact" element={<Contact />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="sales" element={<AdminSales />} />
            <Route path="influencers" element={<AdminInfluencers />} />
            <Route path="commissions" element={<AdminCommissions />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="admin-access" element={<AdminAccess />} />
          </Route>
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
