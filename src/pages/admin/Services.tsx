import { useState } from 'react';
import { Plus, Edit2, Trash2, ChevronUp, ChevronDown, X } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import {
  Service,
  getServices,
  addService,
  updateService,
  deleteService,
  moveServiceUp,
  moveServiceDown,
} from '@/lib/servicesStore';
import { useSyncServices } from '@/hooks/useSync';

interface ServiceFormData {
  name: string;
  shortDescription: string;
  price: number;
  category: string;
  features: string[];
  popular?: boolean;
  minReferrals?: number;
  maxReferrals?: number;
  serviceDiscount?: number;
  serviceCommissionRate?: number;
}

const AdminServices = () => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const { data: services, refresh } = useSyncServices({
    subscribeToChanges: true,
  });

  const [formData, setFormData] = useState<ServiceFormData>({
    name: '',
    shortDescription: '',
    price: 0,
    category: '',
    features: [],
    minReferrals: 0,
    maxReferrals: 100,
    serviceDiscount: 0,
    serviceCommissionRate: 10,
  });

  const [featureInput, setFeatureInput] = useState('');

  const handleOpenDialog = (service?: Service) => {
    if (service) {
      setEditingId(service.id);
      setFormData({
        name: service.name,
        shortDescription: service.shortDescription,
        price: service.price,
        category: service.category,
        features: service.features,
        popular: service.popular,
        minReferrals: service.minReferrals || 0,
        maxReferrals: service.maxReferrals || 100,
        serviceDiscount: service.serviceDiscount || 0,
        serviceCommissionRate: service.serviceCommissionRate || 10,
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        shortDescription: '',
        price: 0,
        category: '',
        features: [],
        minReferrals: 0,
        maxReferrals: 100,
        serviceDiscount: 0,
        serviceCommissionRate: 10,
      });
    }
    setFeatureInput('');
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingId(null);
    setFormData({
      name: '',
      shortDescription: '',
      price: 0,
      category: '',
      features: [],
      minReferrals: 0,
      maxReferrals: 100,
      serviceDiscount: 0,
      serviceCommissionRate: 10,
    });
    setFeatureInput('');
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFormData({
        ...formData,
        features: [...formData.features, featureInput.trim()],
      });
      setFeatureInput('');
    }
  };

  const removeFeature = (index: number) => {
    setFormData({
      ...formData,
      features: formData.features.filter((_, i) => i !== index),
    });
  };

  const handleSave = () => {
    if (!formData.name?.trim()) {
      toast({
        title: 'Error',
        description: 'Service name is required',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.shortDescription?.trim()) {
      toast({
        title: 'Error',
        description: 'Short description is required',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.price || formData.price <= 0) {
      toast({
        title: 'Error',
        description: 'Price must be greater than 0',
        variant: 'destructive',
      });
      return;
    }

    if (formData.features.length === 0) {
      toast({
        title: 'Error',
        description: 'Add at least one feature',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingId) {
        updateService(editingId, {
          name: formData.name,
          shortDescription: formData.shortDescription,
          price: formData.price,
          category: formData.category,
          features: formData.features,
          popular: formData.popular,
          minReferrals: formData.minReferrals,
          maxReferrals: formData.maxReferrals,
          serviceDiscount: formData.serviceDiscount,
          serviceCommissionRate: formData.serviceCommissionRate,
        } as Partial<Service>);

        toast({
          title: 'Success',
          description: 'Service updated! Changes synced everywhere.',
        });
      } else {
        const newService: Service = {
          id: `service-${Date.now()}`,
          name: formData.name,
          shortDescription: formData.shortDescription,
          description: formData.shortDescription, // Use shortDescription as fallback
          price: formData.price,
          currency: 'EUR',
          category: formData.category as any,
          features: formData.features,
          popular: formData.popular || false,
          minReferrals: formData.minReferrals || 0,
          maxReferrals: formData.maxReferrals || 100,
          serviceDiscount: formData.serviceDiscount || 0,
          serviceCommissionRate: formData.serviceCommissionRate || 10,
        };

        addService(newService);
        toast({
          title: 'Success',
          description: 'New service created! Visible everywhere.',
        });
      }

      handleCloseDialog();
      refresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save service',
        variant: 'destructive',
      });
      console.error(error);
    }
  };

  const handleDelete = (service: Service) => {
    setSelectedService(service);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (selectedService) {
      try {
        deleteService(selectedService.id);
        toast({
          title: 'Deleted',
          description: `Service ${selectedService.name} removed from everywhere.`,
        });
        refresh();
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete service',
          variant: 'destructive',
        });
      }
      setIsDeleteOpen(false);
      setSelectedService(null);
    }
  };

  const handleMoveUp = () => {
    if (!selectedServiceId) {
      toast({
        title: 'Error',
        description: 'Please select a service first',
        variant: 'destructive',
      });
      return;
    }

    try {
      moveServiceUp(selectedServiceId);
      toast({
        title: 'Success',
        description: 'Service moved up!',
      });
      refresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to move service',
        variant: 'destructive',
      });
    }
  };

  const handleMoveDown = () => {
    if (!selectedServiceId) {
      toast({
        title: 'Error',
        description: 'Please select a service first',
        variant: 'destructive',
      });
      return;
    }

    try {
      moveServiceDown(selectedServiceId);
      toast({
        title: 'Success',
        description: 'Service moved down!',
      });
      refresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to move service',
        variant: 'destructive',
      });
    }
  };

  const handleClearSelection = () => {
    setSelectedServiceId(null);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Services Management</h1>
          <p className="text-gray-600 mt-2">Create and manage service offerings</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2" size="lg">
          <Plus className="h-4 w-4" />
          New Service
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-sm text-gray-600">Total Services</div>
          <div className="text-2xl font-bold mt-2">{services.length}</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-sm text-gray-600">Featured</div>
          <div className="text-2xl font-bold mt-2 text-yellow-600">
            {services.filter(s => s.popular).length}
          </div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-sm text-gray-600">Total Value</div>
          <div className="text-2xl font-bold mt-2 text-green-600">
            ₹{services.reduce((sum, s) => sum + s.price, 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Selection and Reorder Controls */}
      {selectedServiceId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-900">
              Selected: <span className="font-bold">{services.find(s => s.id === selectedServiceId)?.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleMoveUp} 
              variant="outline" 
              size="sm"
              className="gap-2"
            >
              <ChevronUp className="h-4 w-4" />
              Move Up
            </Button>
            <Button 
              onClick={handleMoveDown} 
              variant="outline" 
              size="sm"
              className="gap-2"
            >
              <ChevronDown className="h-4 w-4" />
              Move Down
            </Button>
            <Button 
              onClick={handleClearSelection} 
              variant="ghost" 
              size="sm"
              className="gap-2 text-red-600 hover:text-red-700"
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-12">#</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Tiers</TableHead>
              <TableHead>Features</TableHead>
              <TableHead>Popular</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service, index) => (
              <TableRow 
                key={service.id} 
                className={`hover:bg-gray-50 cursor-pointer transition-colors ${
                  selectedServiceId === service.id ? 'bg-blue-100' : ''
                }`}
                onClick={() => setSelectedServiceId(service.id)}
              >
                <TableCell className="font-semibold text-center">{index + 1}</TableCell>
                <TableCell className="font-semibold">{service.name}</TableCell>
                <TableCell className="text-sm max-w-xs truncate">{service.shortDescription}</TableCell>
                <TableCell className="text-sm capitalize">{service.category}</TableCell>
                <TableCell className="font-mono font-bold">₹{service.price.toLocaleString('en-IN')}</TableCell>
                <TableCell className="text-sm">
                  {(service as any).serviceDiscount || 0}%
                </TableCell>
                <TableCell className="text-sm">
                  {(service as any).minReferrals || 0} - {(service as any).maxReferrals || 100}
                </TableCell>
                <TableCell className="text-sm">
                  {service.features.length} items
                </TableCell>
                <TableCell>
                  {service.popular ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Featured
                    </span>
                  ) : (
                    <span className="text-gray-500 text-sm">-</span>
                  )}
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDialog(service);
                    }}
                    className="gap-2"
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(service);
                    }}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Service' : 'Create New Service'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Service Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Executive Pitch Deck"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Short Description *</label>
              <Input
                value={formData.shortDescription}
                onChange={(e) =>
                  setFormData({ ...formData, shortDescription: e.target.value })
                }
                placeholder="One-line summary for listings"
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Price (₹) *</label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="99999"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Input
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="e.g., consulting, pitch, valuation"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="popular"
                checked={formData.popular || false}
                onChange={(e) =>
                  setFormData({ ...formData, popular: e.target.checked })
                }
                className="h-4 w-4"
              />
              <label htmlFor="popular" className="text-sm font-medium">
                Mark as Featured/Popular
              </label>
            </div>

            <div className="border-t pt-4 mt-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Referral Configuration</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Min Referrals</label>
                  <Input
                    type="number"
                    value={formData.minReferrals}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minReferrals: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Max Referrals</label>
                  <Input
                    type="number"
                    value={formData.maxReferrals}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxReferrals: parseInt(e.target.value) || 100,
                      })
                    }
                    placeholder="100"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Pricing & Commission</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Service Discount (%)</label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.serviceDiscount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        serviceDiscount: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="0"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Discount applied to this service</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Commission Rate (%)</label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.serviceCommissionRate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        serviceCommissionRate: parseInt(e.target.value) || 10,
                      })
                    }
                    placeholder="10"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Commission % influencers earn for this service</p>
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Features *</label>
              <div className="space-y-2 mt-1">
                <div className="flex gap-2">
                  <Input
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addFeature();
                      }
                    }}
                    placeholder="Add a feature and press Enter or click Add"
                  />
                  <Button type="button" onClick={addFeature} variant="outline">
                    Add
                  </Button>
                </div>

                <div className="space-y-2">
                  {formData.features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-2 rounded"
                    >
                      <span className="text-sm">{feature}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFeature(index)}
                        className="text-red-600"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingId ? 'Update Service' : 'Create Service'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete Service?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete <strong>{selectedService?.name}</strong>?
            This action cannot be undone and will remove it from everywhere.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminServices;
