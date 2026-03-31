import { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  Package, 
  Settings, 
  ChevronLeft,
  Menu,
  BarChart3,
  Wallet,
  Tag,
  Shield
} from 'lucide-react';

const sidebarLinks = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { name: 'Sales', path: '/admin/sales', icon: ShoppingBag },
  { name: 'Influencers', path: '/admin/influencers', icon: Users },
  { name: 'Commissions', path: '/admin/commissions', icon: Wallet },
  { name: 'Services', path: '/admin/services', icon: Package },
  { name: 'Coupons', path: '/admin/coupons', icon: Tag },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
  { name: 'Admin Access', path: '/admin/admin-access', icon: Shield },
];

export const AdminLayout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-secondary/30 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-sidebar z-50 transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4 sm:p-6 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">IP</span>
            </div>
            <div>
              <span className="font-display font-bold text-lg text-sidebar-foreground">Admin</span>
              <p className="text-xs text-sidebar-foreground/70">Nikhil Parmar</p>
            </div>
          </Link>
        </div>

        <nav className="p-4 space-y-1">
          {sidebarLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setSidebarOpen(false)}
              className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
            >
              <link.icon size={20} />
              <span className="font-medium">{link.name}</span>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-sidebar-border">
          <Link
            to="/"
            className="sidebar-link text-sm"
          >
            <ChevronLeft size={18} />
            <span>Back to Website</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-background border-b border-border p-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-secondary rounded-lg"
          >
            <Menu size={24} />
          </button>
          <span className="font-display font-bold">Admin Panel</span>
          <div className="w-10" />
        </header>
        
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
