import { useState } from 'react';
import { Plus, Edit2, Trash2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Coupon,
  getCoupons,
  addCoupon,
  updateCoupon,
  deleteCoupon,
  getCouponStats,
} from '@/lib/couponsStore';
import { getInfluencers } from '@/lib/influencerStore';
import { useSyncCoupons } from '@/hooks/useSync';

// Mock data for demonstration
const initialCoupons: Coupon[] = [
  {
    id: '1',
    code: 'WELCOME20',
    discount_type: 'percentage',
    discount_value: 20,
    min_order_amount: 10000,
    max_uses: 100,
    used_count: 45,
    is_active: true,
    expires_at: '2024-12-31',
    created_at: '2024-01-01'
  },
  {
    id: '2',
    code: 'FLAT5000',
    discount_type: 'fixed',
    discount_value: 5000,
    min_order_amount: 25000,
    max_uses: 50,
    used_count: 12,
    is_active: true,
    expires_at: '2024-06-30',
    created_at: '2024-01-15'
  },
  {
    id: '3',
    code: 'SHARK30',
    discount_type: 'percentage',
    discount_value: 30,
    min_order_amount: 50000,
    max_uses: 20,
    used_count: 20,
    is_active: false,
    expires_at: '2024-03-01',
    created_at: '2024-02-01'
  },
];


export default function CouponsPage() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  const { data: coupons, refresh } = useSyncCoupons({
    subscribeToChanges: true,
  });

  // Get influencers for lookup
  const influencers = getInfluencers();
  const influencerMap = new Map(influencers.map(inf => [inf.id.toString(), inf.name]));

  const [formData, setFormData] = useState<Partial<Coupon>>({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 0,
    maxUses: 100,
    currentUses: 0,
    isActive: true,
  });

  const stats = getCouponStats();

  // Get influencer name from coupon
  const getInfluencerName = (coupon: Coupon) => {
    if (!coupon.influencerId) return null;
    return influencerMap.get(coupon.influencerId);
  };

  const handleOpenDialog = (coupon?: Coupon) => {
    if (coupon) {
      setEditingId(coupon.id);
      setFormData(coupon);
    } else {
      setEditingId(null);
      setFormData({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 0,
        maxUses: 100,
        currentUses: 0,
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingId(null);
    setFormData({});
  };

  const handleSave = () => {
    if (!formData.code?.trim()) {
      toast({
        title: 'Error',
        description: 'Coupon code is required',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.discountValue || formData.discountValue <= 0) {
      toast({
        title: 'Error',
        description: 'Discount value must be greater than 0',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingId) {
        updateCoupon(editingId, {
          code: formData.code,
          description: formData.description,
          discountType: formData.discountType,
          discountValue: formData.discountValue,
          maxUses: formData.maxUses || 100,
          minOrderValue: formData.minOrderValue,
          isActive: formData.isActive,
          expiryDate: formData.expiryDate,
        });

        toast({
          title: 'Success',
          description: 'Coupon updated! Changes synced everywhere.',
        });
      } else {
        const newCoupon: Coupon = {
          id: `coupon-${Date.now()}`,
          code: formData.code!,
          description: formData.description!,
          discountType: (formData.discountType || 'percentage') as 'percentage' | 'fixed',
          discountValue: formData.discountValue!,
          maxUses: formData.maxUses || 100,
          currentUses: 0,
          minOrderValue: formData.minOrderValue,
          isActive: formData.isActive !== false,
        };

        addCoupon(newCoupon);
        toast({
          title: 'Success',
          description: 'New coupon created! Visible everywhere.',
        });
      }

      handleCloseDialog();
      refresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save coupon',
        variant: 'destructive',
      });
      console.error(error);
    }
  };

  const handleDelete = (coupon: Coupon) => {
    setSelectedCoupon(coupon);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (selectedCoupon) {
      try {
        deleteCoupon(selectedCoupon.id);
        toast({
          title: 'Deleted',
          description: `Coupon ${selectedCoupon.code} removed from everywhere.`,
        });
        refresh();
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete coupon',
          variant: 'destructive',
        });
      }
      setIsDeleteOpen(false);
      setSelectedCoupon(null);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return 'No expiry';
    return new Date(date).toLocaleDateString('en-IN');
  };

  const getStatusBadge = (coupon: Coupon) => {
    if (!coupon.isActive) return <span className="text-red-600 text-sm">Inactive</span>;
    if (coupon.currentUses >= coupon.maxUses) return <span className="text-orange-600 text-sm">Maxed Out</span>;
    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      return <span className="text-red-600 text-sm">Expired</span>;
    }
    return <span className="text-green-600 text-sm">Active</span>;
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Coupon Management</h1>
          <p className="text-gray-600 mt-2">Create and manage promotional coupons</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2" size="lg">
          <Plus className="h-4 w-4" />
          New Coupon
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-sm text-gray-600">Total Coupons</div>
          <div className="text-2xl font-bold mt-2">{stats.total}</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-sm text-gray-600">Active</div>
          <div className="text-2xl font-bold mt-2 text-green-600">{stats.active}</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-sm text-gray-600">Expired</div>
          <div className="text-2xl font-bold mt-2 text-red-600">{stats.expired}</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-sm text-gray-600">Maxed Out</div>
          <div className="text-2xl font-bold mt-2 text-orange-600">{stats.maxedOut}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Code</TableHead>
              <TableHead>Influencer</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Uses</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons.map((coupon) => {
              const influencerName = getInfluencerName(coupon);
              return (
              <TableRow key={coupon.id} className="hover:bg-gray-50">
                <TableCell className="font-mono font-semibold">{coupon.code}</TableCell>
                <TableCell>
                  {influencerName ? (
                    <Badge variant="secondary" className="gap-1">
                      <User className="w-3 h-3" />
                      {influencerName}
                    </Badge>
                  ) : (
                    <span className="text-gray-400 text-sm">—</span>
                  )}
                </TableCell>
                <TableCell className="text-sm">{coupon.description}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {coupon.discountType === 'percentage' ? '%' : '₹'}
                  </span>
                </TableCell>
                <TableCell>
                  {coupon.discountType === 'percentage'
                    ? `${coupon.discountValue}%`
                    : `₹${coupon.discountValue.toLocaleString('en-IN')}`}
                </TableCell>
                <TableCell className="text-sm">
                  {coupon.currentUses} / {coupon.maxUses}
                </TableCell>
                <TableCell className="text-sm">{formatDate(coupon.expiryDate)}</TableCell>
                <TableCell>{getStatusBadge(coupon)}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDialog(coupon)}
                    className="gap-2"
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(coupon)}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Coupon' : 'Create New Coupon'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Coupon Code *</label>
              <Input
                value={formData.code || ''}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value.toUpperCase() })
                }
                placeholder="e.g., LAUNCH30"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Description (Optional)</label>
              <Input
                value={formData.description || ''}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="e.g., 30% off on all services"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Discount Type *</label>
                <Select
                  value={formData.discountType || 'percentage'}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      discountType: value as 'percentage' | 'fixed',
                    })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Discount Value *</label>
                <Input
                  type="number"
                  value={formData.discountValue || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      discountValue: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder={
                    formData.discountType === 'percentage' ? '0-100' : '0'
                  }
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Max Uses</label>
              <Input
                type="number"
                value={formData.maxUses || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxUses: parseInt(e.target.value) || 100,
                  })
                }
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Minimum Order Value (Optional)</label>
              <Input
                type="number"
                value={formData.minOrderValue || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    minOrderValue: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
                placeholder="e.g., 50000"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Expiry Date (Optional)</label>
              <Input
                type="date"
                value={formData.expiryDate ? formData.expiryDate.split('T')[0] : ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    expiryDate: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                  })
                }
                className="mt-1"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive !== false}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="h-4 w-4"
              />
              <label htmlFor="isActive" className="text-sm font-medium">
                Active
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingId ? 'Update Coupon' : 'Create Coupon'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete Coupon?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete coupon <strong>{selectedCoupon?.code}</strong>?
            This action cannot be undone and will remove it from everywhere.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
