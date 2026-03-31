import { motion } from 'framer-motion';
import { Bell, CreditCard, Lock, Mail, User } from 'lucide-react';
import { toast } from 'sonner';

const AdminSettings = () => {
  const handleSave = () => {
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm sm:text-base">Manage your account and business settings.</p>
      </div>

      {/* Profile Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4 sm:p-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <User className="text-primary" size={24} />
          <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">Profile Settings</h2>
        </div>

        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Full Name</label>
              <input
                type="text"
                defaultValue="Nikhil Parmar"
                className="input-styled text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Email</label>
              <input
                type="email"
                defaultValue="nikhil@impactfulpitch.com"
                className="input-styled text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Company Name</label>
            <input
              type="text"
              defaultValue="Impactful Pitch Global"
              className="input-styled text-sm"
            />
          </div>
        </div>
      </motion.div>

      {/* Payment Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4 sm:p-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <CreditCard className="text-primary" size={24} />
          <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">Payment Settings</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">UPI ID</label>
            <input
              type="text"
              defaultValue="impactfulpitch@upi"
              className="input-styled text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Bank Account Number</label>
            <input
              type="text"
              defaultValue="XXXX XXXX XXXX 4567"
              className="input-styled text-sm"
            />
          </div>
          <div className="p-4 bg-success/10 rounded-xl border border-success/20">
            <div className="flex items-center gap-2 text-success font-medium text-sm">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Payment gateway connected
            </div>
          </div>
        </div>
      </motion.div>

      {/* Notification Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-4 sm:p-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <Bell className="text-primary" size={24} />
          <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">Notifications</h2>
        </div>

        <div className="space-y-4">
          {[
            { label: 'New sale notification', description: 'Get notified when someone makes a purchase', defaultChecked: true },
            { label: 'Weekly report', description: 'Receive a weekly sales summary every Monday', defaultChecked: true },
            { label: 'Influencer activity', description: 'Get notified when influencers generate sales', defaultChecked: false },
          ].map((setting, i) => (
            <div key={i} className="flex items-start sm:items-center justify-between gap-4 p-3 sm:p-4 bg-secondary/50 rounded-xl">
              <div>
                <div className="font-medium text-foreground text-sm">{setting.label}</div>
                <div className="text-muted-foreground text-xs sm:text-sm">{setting.description}</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                <input type="checkbox" defaultChecked={setting.defaultChecked} className="sr-only peer" />
                <div className="w-11 h-6 bg-secondary rounded-full peer peer-checked:bg-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
              </label>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Security */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-4 sm:p-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <Lock className="text-primary" size={24} />
          <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">Security</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">Current Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="input-styled text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="input-styled text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Confirm Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="input-styled text-sm"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 sm:px-8 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:shadow-lg transition-all text-sm sm:text-base"
        >
          Save All Changes
        </button>
      </div>
    </div>
  );
};

export default AdminSettings;
