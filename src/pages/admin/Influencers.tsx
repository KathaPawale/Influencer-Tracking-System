import { motion } from 'framer-motion';
import { formatPrice, getServices } from '@/lib/servicesStore';
import { Plus, TrendingUp, Users, Share2, Eye, EyeOff, Wallet, Edit2, Trash2, RefreshCw, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { exportInfluencersCSV, exportInfluencersExcel } from '@/lib/csvExport';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { getInfluencers, addInfluencer, refreshInfluencersData, deleteInfluencer, type Influencer } from '@/lib/influencerStore';
import { addInfluencerCommissions } from '@/lib/influencerServiceCommissionStore';
import { getAllOrders, getInfluencerWiseRevenue } from '@/lib/ordersStore';
import ShareKitModal from '@/components/admin/ShareKitModal';

const AdminInfluencers = () => {
  const [influencersList, setInfluencersList] = useState<Influencer[]>(getInfluencers());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingInfluencer, setEditingInfluencer] = useState<Influencer | null>(null);
  const [shareKitInfluencer, setShareKitInfluencer] = useState<Influencer | null>(null);
  const [editCommissionInfluencer, setEditCommissionInfluencer] = useState<Influencer | null>(null);
  const [deleteInfluencerConfirm, setDeleteInfluencerConfirm] = useState<Influencer | null>(null);
  const [newCommissionRate, setNewCommissionRate] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [realTotalSales, setRealTotalSales] = useState(0);
  const [realTotalRevenue, setRealTotalRevenue] = useState(0);
  const [realInfluencerData, setRealInfluencerData] = useState<Record<string, { sales: number; revenue: number }>>({});
  
  const [newInfluencer, setNewInfluencer] = useState({
    name: '', code: '', email: '', phone: '',
    defaultCommissionRate: 15,
  });
  
  const [editInfluencer, setEditInfluencer] = useState({
    name: '', code: '', email: '', phone: '', discount: 10,
    bankAccountName: '', bankAccountNumber: '', bankIfsc: '', bankName: '', upiId: '',
    defaultCommissionRate: 15,
  });

  // Refresh data with auto-update every 2 seconds + listen for admin changes
  useEffect(() => {
    const refreshData = () => {
      setIsRefreshing(true);
      const refreshed = getInfluencers();
      setInfluencersList(refreshed);
      setLastUpdated(new Date());
      setIsRefreshing(false);
    };

    // Initial load
    refreshData();

    // Listen for real-time influencer updates from admin changes
    const handleInfluencerUpdated = () => {
      console.log('👥 Influencer data updated, refreshing stats...');
      refreshData();
    };

    const handleInfluencerChanged = (e: any) => {
      console.log('👥 Influencer changed event received, refreshing stats...');
      refreshData();
    };

    // Add event listeners for instant updates
    window.addEventListener('influencerUpdated', handleInfluencerUpdated);
    window.addEventListener('influencerChanged', handleInfluencerChanged);
    window.addEventListener('storage', (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_influencers') {
        console.log('👥 Influencers storage updated, refreshing...');
        refreshData();
      }
    });

    // Set up auto-refresh interval as fallback
    const interval = setInterval(refreshData, 2000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('influencerUpdated', handleInfluencerUpdated);
      window.removeEventListener('influencerChanged', handleInfluencerChanged);
    };
  }, []);

  // Calculate real sales and revenue from actual orders
  useEffect(() => {
    const calculateRealStats = () => {
      try {
        const allOrders = getAllOrders();
        const influencerWiseData = getInfluencerWiseRevenue(allOrders);
        
        // Sum up all sales and revenue from real orders
        let totalSales = 0;
        let totalRevenue = 0;
        const perInfluencerData: Record<string, { sales: number; revenue: number }> = {};
        
        Object.entries(influencerWiseData).forEach(([influencerId, data]) => {
          totalSales += data.count;
          totalRevenue += data.revenue;
          perInfluencerData[influencerId] = {
            sales: data.count,
            revenue: data.revenue,
          };
        });
        
        setRealTotalSales(totalSales);
        setRealTotalRevenue(totalRevenue);
        setRealInfluencerData(perInfluencerData);
        
        console.log(`📊 Real Stats Updated - Sales: ${totalSales}, Revenue: ₹${totalRevenue}`);
      } catch (error) {
        console.error('Error calculating real stats:', error);
      }
    };

    // Initial calculation
    calculateRealStats();

    // Listen for order changes
    const handleOrdersUpdated = () => {
      console.log('📦 Orders updated, recalculating real stats...');
      calculateRealStats();
    };

    window.addEventListener('paymentProcessed', handleOrdersUpdated);
    window.addEventListener('ordersChanged', handleOrdersUpdated);
    window.addEventListener('storage', (e: StorageEvent) => {
      if (e.key === 'pitch_powerhouse_orders') {
        console.log('📦 Orders storage updated, recalculating stats...');
        calculateRealStats();
      }
    });

    // Auto-recalculate every 2 seconds as fallback
    const interval = setInterval(calculateRealStats, 2000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('paymentProcessed', handleOrdersUpdated);
      window.removeEventListener('ordersChanged', handleOrdersUpdated);
    };
  }, []);

  // Helper function to get real sales/revenue for an influencer
  const getInfluencerRealStats = (influencerId: string) => {
    const realData = realInfluencerData[influencerId];
    if (realData) {
      return realData;
    }
    // Fallback to stored data if no real order data exists
    return { sales: 0, revenue: 0 };
  };



  const handleAddInfluencer = async () => {
    // Validation (simplified - no bank details required for add)
    if (!newInfluencer.name.trim()) {
      toast.error('Please enter influencer name');
      return;
    }
    if (!newInfluencer.code.trim()) {
      toast.error('Please enter referral code');
      return;
    }
    if (!newInfluencer.email.trim()) {
      toast.error('Please enter email address');
      return;
    }

    // Check if code already exists
    if (influencersList.some(inf => inf.code.toUpperCase() === newInfluencer.code.toUpperCase())) {
      toast.error('Referral code already exists!');
      return;
    }

    try {
      setIsSubmitting(true);

      // Create new influencer object
      const createdInfluencer: Influencer = {
        id: Math.max(...influencersList.map(i => i.id), 0) + 1,
        name: newInfluencer.name.trim(),
        code: newInfluencer.code.toUpperCase().trim(),
        discount: 10, // Default discount
        commissionRate: newInfluencer.defaultCommissionRate,
        sales: 0,
        revenue: 0,
        email: newInfluencer.email.trim(),
        phone: newInfluencer.phone.trim(),
        joined: new Date().toISOString().split('T')[0],
        bankDetails: {
          accountName: '',
          accountNumber: '',
          ifscCode: '',
          bankName: '',
          upiId: undefined,
        },
      };

      // Add to persistent store
      addInfluencer(createdInfluencer);
      
      // Create service-specific commissions for this influencer
      addInfluencerCommissions(
        createdInfluencer.id,
        newInfluencer.defaultCommissionRate
      );
      
      // Refresh local state
      refreshInfluencersData();
      setInfluencersList(getInfluencers());

      // Dispatch event to notify other components about new influencer
      window.dispatchEvent(new CustomEvent('influencerUpdated', { 
        detail: { 
          influencerId: createdInfluencer.id, 
          influencerName: createdInfluencer.name,
          discount: createdInfluencer.discount,
          commissionRate: createdInfluencer.commissionRate
        }
      }));
      window.dispatchEvent(new CustomEvent('influencerChanged'));

      // Show success
      toast.success(`✅ Influencer "${newInfluencer.name}" added with service commissions configured!`);

      // Reset form and close modal
      setNewInfluencer({ 
        name: '', code: '', email: '', phone: '',
        defaultCommissionRate: 15,
      });
      setShowAddModal(false);
    } catch (error) {
      toast.error('Failed to add influencer. Please try again.');
      console.error('Error adding influencer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditInfluencer = async () => {
    // Validation
    if (!editInfluencer.name.trim()) {
      toast.error('Please enter influencer name');
      return;
    }
    if (!editInfluencer.code.trim()) {
      toast.error('Please enter referral code');
      return;
    }

    try {
      setIsSubmitting(true);

      if (!editingInfluencer) return;

      // Update influencer
      const updatedInfluencer: Influencer = {
        ...editingInfluencer,
        name: editInfluencer.name.trim(),
        code: editInfluencer.code.toUpperCase().trim(),
        email: editInfluencer.email.trim(),
        phone: editInfluencer.phone.trim(),
        discount: editInfluencer.discount,
        commissionRate: editInfluencer.defaultCommissionRate,
        bankDetails: {
          accountName: editInfluencer.bankAccountName.trim(),
          accountNumber: editInfluencer.bankAccountNumber.trim(),
          ifscCode: editInfluencer.bankIfsc.toUpperCase().trim(),
          bankName: editInfluencer.bankName.trim(),
          upiId: editInfluencer.upiId.trim() || undefined,
        },
      };

      // Update in store
      const updatedList = influencersList.map(i => i.id === editingInfluencer.id ? updatedInfluencer : i);
      setInfluencersList(updatedList);
      localStorage.setItem('pitch_powerhouse_influencers', JSON.stringify(updatedList));

      // Dispatch event to notify other components about influencer update
      window.dispatchEvent(new CustomEvent('influencerUpdated', { 
        detail: { 
          influencerId: updatedInfluencer.id, 
          influencerName: updatedInfluencer.name,
          discount: updatedInfluencer.discount,
          commissionRate: updatedInfluencer.commissionRate
        }
      }));
      window.dispatchEvent(new CustomEvent('influencerChanged'));

      // Show success
      toast.success(`✅ Influencer "${editInfluencer.name}" updated successfully!`);

      // Reset and close modal
      setShowEditModal(false);
      setEditingInfluencer(null);
    } catch (error) {
      console.error('Error updating influencer:', error);
      toast.error('Failed to update influencer');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Influencers</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Manage your affiliate partners and their performance. • 🔄 Real-time data • Updated: {lastUpdated.toLocaleTimeString('en-IN')}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-secondary rounded-lg p-1 border border-border">
            <button
              onClick={() => exportInfluencersCSV(influencersList)}
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-secondary text-foreground rounded-lg font-medium hover:bg-secondary/80 transition-all text-xs sm:text-sm"
              title="Export as CSV"
            >
              <Download size={16} />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={() => exportInfluencersExcel(influencersList)}
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-secondary text-foreground rounded-lg font-medium hover:bg-secondary/80 transition-all text-xs sm:text-sm"
              title="Export as Excel"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Excel</span>
            </button>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:shadow-lg transition-all text-sm sm:text-base"
          >
            <Plus size={18} />
            Add Influencer
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
          <Users className="w-8 h-8 text-primary mb-3" />
          <div className="font-display text-2xl font-bold text-foreground">{influencersList.length}</div>
          <div className="text-muted-foreground text-sm">Active Influencers</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card">
          <TrendingUp className="w-8 h-8 text-success mb-3" />
          <div className="font-display text-2xl font-bold text-foreground">
            {realTotalSales}
          </div>
          <div className="text-muted-foreground text-sm">Total Referred Sales</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card">
          <Wallet className="w-8 h-8 text-primary mb-3" />
          <div className="font-display text-2xl font-bold text-foreground">
            {formatPrice(realTotalRevenue)}
          </div>
          <div className="text-muted-foreground text-sm">Total Revenue Generated</div>
        </motion.div>
      </div>

      {/* Influencers Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Commission Rate</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {influencersList.map((influencer) => {
              const realStats = getInfluencerRealStats(String(influencer.id));
              return (
                <TableRow key={influencer.id} className="hover:bg-muted/50">
                  <TableCell className="font-semibold text-foreground">{influencer.name}</TableCell>
                  <TableCell className="font-mono text-sm text-primary">{influencer.code}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{influencer.email}</TableCell>
                  <TableCell className="text-sm text-muted-foreground font-mono">{influencer.phone}</TableCell>
                  <TableCell className="text-sm font-medium">{influencer.discount}%</TableCell>
                  <TableCell>
                    <Badge variant="default" className="text-xs cursor-pointer hover:opacity-80" onClick={() => {
                      setEditCommissionInfluencer(influencer);
                      setNewCommissionRate(influencer.commissionRate);
                    }} title="Click to edit">
                      {influencer.commissionRate}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShareKitInfluencer(influencer)}
                        title="Share promotion kit"
                        className="gap-1"
                      >
                        <Share2 size={14} />
                        Share
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingInfluencer(influencer);
                          setEditInfluencer({
                            name: influencer.name,
                            code: influencer.code,
                            email: influencer.email,
                            phone: influencer.phone,
                            discount: influencer.discount,
                            bankAccountName: influencer.bankDetails?.accountName || '',
                            bankAccountNumber: influencer.bankDetails?.accountNumber || '',
                            bankIfsc: influencer.bankDetails?.ifscCode || '',
                            bankName: influencer.bankDetails?.bankName || '',
                            upiId: influencer.bankDetails?.upiId || '',
                            defaultCommissionRate: influencer.commissionRate,
                          });
                          setShowEditModal(true);
                        }}
                        title="Edit influencer details"
                        className="gap-1"
                      >
                        <Edit2 size={14} />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteInfluencerConfirm(influencer)}
                        title="Delete influencer"
                        className="gap-1 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 size={14} />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Share Kit Modal */}
      {shareKitInfluencer && (
        <ShareKitModal
          influencer={shareKitInfluencer}
          onClose={() => setShareKitInfluencer(null)}
        />
      )}

      {/* Add Influencer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-2xl p-6 sm:p-8 w-full max-w-lg my-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold mb-6">Add New Influencer</h2>
            
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">👤 Basic Information</h3>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Name *</label>
                <input type="text" value={newInfluencer.name} onChange={(e) => setNewInfluencer({ ...newInfluencer, name: e.target.value })} className="input-styled text-sm" placeholder="Influencer Name" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Email *</label>
                <input type="email" value={newInfluencer.email} onChange={(e) => setNewInfluencer({ ...newInfluencer, email: e.target.value })} className="input-styled text-sm" placeholder="email@example.com" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Phone</label>
                <input type="tel" value={newInfluencer.phone} onChange={(e) => setNewInfluencer({ ...newInfluencer, phone: e.target.value })} className="input-styled text-sm" placeholder="9876543210" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Referral Code *</label>
                <input type="text" value={newInfluencer.code} onChange={(e) => setNewInfluencer({ ...newInfluencer, code: e.target.value.toUpperCase() })} className="input-styled text-sm" placeholder="KATHA20" />
              </div>

              <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2 pt-2">💰 Service-Based Commission</h3>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Default Commission Rate (%) *</label>
                <input type="number" min="5" max="100" value={newInfluencer.defaultCommissionRate} onChange={(e) => setNewInfluencer({ ...newInfluencer, defaultCommissionRate: parseInt(e.target.value) })} className="input-styled text-sm" placeholder="15" title="Applied to all services. Can customize per service later." />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button 
                onClick={() => setShowAddModal(false)} 
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 border border-border rounded-xl font-medium hover:bg-secondary transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddInfluencer} 
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:shadow-lg transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Adding...' : 'Add Influencer'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Commission Rate Modal */}
      {editCommissionInfluencer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-2xl p-6 sm:p-8 w-full max-w-sm"
          >
            <h2 className="font-display text-xl font-bold mb-4">Set Commission Rate</h2>
            <p className="text-sm text-muted-foreground mb-4">For: <span className="font-semibold text-foreground">{editCommissionInfluencer.name}</span></p>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Commission Rate (%)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newCommissionRate}
                    onChange={(e) => setNewCommissionRate(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="input-styled text-sm flex-1"
                    placeholder="Enter rate"
                  />
                  <span className="text-xl font-bold text-foreground flex items-center">%</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Admin decides the commission rate. All orders will use this rate.</p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setEditCommissionInfluencer(null)}
                className="flex-1 px-4 py-2 border border-border rounded-lg font-medium hover:bg-secondary transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const updated = influencersList.map(inf =>
                    inf.id === editCommissionInfluencer.id
                      ? { ...inf, commissionRate: newCommissionRate }
                      : inf
                  );
                  setInfluencersList(updated);
                  
                  const allInfluencers = getInfluencers();
                  const updatedAll = allInfluencers.map(inf =>
                    inf.id === editCommissionInfluencer.id
                      ? { ...inf, commissionRate: newCommissionRate }
                      : inf
                  );
                  localStorage.setItem('impactful_pitch_influencers', JSON.stringify(updatedAll));
                  
                  toast.success(`✅ Commission rate updated to ${newCommissionRate}%`);
                  setEditCommissionInfluencer(null);
                }}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:shadow-lg transition-all text-sm"
              >
                Save Rate
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Influencer Confirmation Dialog */}
      {deleteInfluencerConfirm && (
        <AlertDialog open={!!deleteInfluencerConfirm} onOpenChange={() => setDeleteInfluencerConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogTitle>Delete Influencer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="font-semibold text-foreground">{deleteInfluencerConfirm.name}</span>? This action cannot be undone. All associated commissions and data will be removed.
            </AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDeleteInfluencerConfirm(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  deleteInfluencer(deleteInfluencerConfirm.id);
                  const updated = influencersList.filter(inf => inf.id !== deleteInfluencerConfirm.id);
                  setInfluencersList(updated);
                  
                  // Dispatch event to notify other components about influencer deletion
                  window.dispatchEvent(new CustomEvent('influencerUpdated', { 
                    detail: { 
                      influencerId: deleteInfluencerConfirm.id, 
                      influencerName: deleteInfluencerConfirm.name,
                      deleted: true
                    }
                  }));
                  window.dispatchEvent(new CustomEvent('influencerChanged'));
                  
                  setDeleteInfluencerConfirm(null);
                  toast.success(`✅ Influencer ${deleteInfluencerConfirm.name} deleted successfully`);
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* Edit Influencer Modal */}
      {showEditModal && editingInfluencer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-2xl p-6 sm:p-8 w-full max-w-lg my-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold mb-6">Edit Influencer</h2>
            
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">👤 Basic Information</h3>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Name *</label>
                <input type="text" value={editInfluencer.name} onChange={(e) => setEditInfluencer({ ...editInfluencer, name: e.target.value })} className="input-styled text-sm" placeholder="Influencer Name" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Email</label>
                <input type="email" value={editInfluencer.email} onChange={(e) => setEditInfluencer({ ...editInfluencer, email: e.target.value })} className="input-styled text-sm" placeholder="email@example.com" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Phone</label>
                <input type="tel" value={editInfluencer.phone} onChange={(e) => setEditInfluencer({ ...editInfluencer, phone: e.target.value })} className="input-styled text-sm" placeholder="9876543210" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Referral Code *</label>
                <input type="text" value={editInfluencer.code} onChange={(e) => setEditInfluencer({ ...editInfluencer, code: e.target.value.toUpperCase() })} className="input-styled text-sm" placeholder="KATHA20" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Discount %</label>
                <input type="number" min="5" max="50" value={editInfluencer.discount} onChange={(e) => setEditInfluencer({ ...editInfluencer, discount: parseInt(e.target.value) })} className="input-styled text-sm" />
              </div>

              <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2 pt-2">🏦 Bank Details (for Commission Payouts)</h3>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Account Holder Name</label>
                <input type="text" value={editInfluencer.bankAccountName} onChange={(e) => setEditInfluencer({ ...editInfluencer, bankAccountName: e.target.value })} className="input-styled text-sm" placeholder="Full name as on bank account" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Account Number</label>
                <input type="text" value={editInfluencer.bankAccountNumber} onChange={(e) => setEditInfluencer({ ...editInfluencer, bankAccountNumber: e.target.value })} className="input-styled text-sm" placeholder="1234567890123456" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">IFSC Code</label>
                  <input type="text" value={editInfluencer.bankIfsc} onChange={(e) => setEditInfluencer({ ...editInfluencer, bankIfsc: e.target.value.toUpperCase() })} className="input-styled text-sm" placeholder="SBIN0001234" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Bank Name</label>
                  <input type="text" value={editInfluencer.bankName} onChange={(e) => setEditInfluencer({ ...editInfluencer, bankName: e.target.value })} className="input-styled text-sm" placeholder="State Bank of India" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">UPI ID (Optional)</label>
                <input type="text" value={editInfluencer.upiId} onChange={(e) => setEditInfluencer({ ...editInfluencer, upiId: e.target.value })} className="input-styled text-sm" placeholder="name@upi" />
              </div>

              <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2 pt-2">💰 Commission Rate</h3>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Commission Rate (%)</label>
                <input type="number" min="5" max="100" value={editInfluencer.defaultCommissionRate} onChange={(e) => setEditInfluencer({ ...editInfluencer, defaultCommissionRate: parseInt(e.target.value) })} className="input-styled text-sm" placeholder="15" />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button 
                onClick={() => {
                  setShowEditModal(false);
                  setEditingInfluencer(null);
                }} 
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 border border-border rounded-xl font-medium hover:bg-secondary transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button 
                onClick={handleEditInfluencer} 
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:shadow-lg transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </motion.div>
        </div>
      )}


    </div>
  );
};

export default AdminInfluencers;


