import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit2, Lock, Shield, Clock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { adminStore, Admin } from '@/lib/adminStore';
import { toast } from 'sonner';

const AdminAccess = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'standard-admin' as 'super-admin' | 'standard-admin',
  });

  useEffect(() => {
    refreshAdmins();
  }, []);

  const refreshAdmins = () => {
    const allAdmins = adminStore.getAllAdmins();
    setAdmins(allAdmins);
  };

  const handleOpenDialog = (admin?: Admin) => {
    if (admin) {
      setEditingId(admin.id);
      setFormData({
        fullName: admin.fullName,
        email: admin.email,
        password: admin.password,
        confirmPassword: admin.password,
        role: admin.role,
      });
    } else {
      setEditingId(null);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'standard-admin',
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingId(null);
    setFormData({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'standard-admin',
    });
  };

  const handleSave = () => {
    // Validation
    if (!formData.fullName.trim()) {
      toast.error('Please enter full name');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('Please enter email');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Please enter a valid email');
      return;
    }

    if (!formData.password.trim()) {
      toast.error('Please enter password');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      if (editingId) {
        // Update existing admin
        const result = adminStore.updateAdmin(editingId, {
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          isActive: true,
        });

        if (!result) {
          toast.error('Failed to update admin. Email may already be in use.');
          return;
        }

        toast.success(`Admin ${formData.fullName} updated successfully`);
      } else {
        // Create new admin
        if (!adminStore.canAddMoreAdmins()) {
          toast.error(`Maximum ${adminStore.getRemainingSlots() === 0 ? '3' : 'admin'} admins reached`);
          return;
        }

        const result = adminStore.addAdmin({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          isActive: true,
        });

        if (!result) {
          toast.error('Failed to create admin. Email may already be in use.');
          return;
        }

        toast.success(`Admin ${formData.fullName} created successfully`);
      }

      refreshAdmins();
      handleCloseDialog();
    } catch (error) {
      toast.error('Failed to save admin');
      console.error(error);
    }
  };

  const handleDelete = (admin: Admin) => {
    setSelectedAdmin(admin);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (selectedAdmin) {
      try {
        adminStore.deleteAdmin(selectedAdmin.id);
        toast.success(`Admin ${selectedAdmin.fullName} deleted successfully`);
        refreshAdmins();
      } catch (error) {
        toast.error('Failed to delete admin');
        console.error(error);
      }
      setIsDeleteOpen(false);
      setSelectedAdmin(null);
    }
  };

  const activeAdmins = admins.filter(a => a.isActive);
  const totalSlots = 3;
  const usedSlots = activeAdmins.length;
  const availableSlots = totalSlots - usedSlots;

  const getRoleIcon = (role: string) => {
    return role === 'super-admin' ? (
      <Shield size={16} className="text-purple-600" />
    ) : (
      <Lock size={16} className="text-blue-600" />
    );
  };

  const getRoleBadge = (role: string) => {
    return role === 'super-admin' ? (
      <Badge className="bg-purple-500/20 text-purple-600 hover:bg-purple-500/30">
        Super Admin
      </Badge>
    ) : (
      <Badge className="bg-blue-500/20 text-blue-600 hover:bg-blue-500/30">
        Admin (Standard)
      </Badge>
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Access Control</h1>
          <p className="text-gray-600 mt-2">Manage admin users. Maximum {totalSlots}/{totalSlots} active admins.</p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          disabled={!adminStore.canAddMoreAdmins()}
          className="gap-2"
          size="lg"
        >
          <Plus className="h-4 w-4" />
          Add New Admin
        </Button>
      </div>

      {/* Admin Capacity Card */}
      <Card className="border-2">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Admin Capacity</h3>
            <span className={`text-xl font-bold ${usedSlots >= totalSlots ? 'text-red-600' : 'text-green-600'}`}>
              {usedSlots}/{totalSlots}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all ${
                usedSlots >= totalSlots
                  ? 'bg-red-500'
                  : usedSlots >= 2
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${(usedSlots / totalSlots) * 100}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-3">
            {availableSlots > 0 ? (
              <>
                <span className="text-green-600 font-medium">{availableSlots} slot{availableSlots !== 1 ? 's' : ''} available</span>
              </>
            ) : (
              <span className="text-red-600 font-medium">Maximum admins reached</span>
            )}
          </p>
        </CardContent>
      </Card>

      {/* Active Admins Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Admins ({activeAdmins.length})</h2>

        {activeAdmins.length === 0 ? (
          <div className="bg-white rounded-lg border p-12 text-center">
            <Shield size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">No active admins</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeAdmins.map((admin) => (
                  <TableRow key={admin.id} className="hover:bg-gray-50">
                    <TableCell className="font-semibold flex items-center gap-2">
                      {getRoleIcon(admin.role)}
                      {admin.fullName}
                    </TableCell>
                    <TableCell className="text-sm flex items-center gap-2">
                      <Mail size={14} className="text-gray-400" />
                      {admin.email}
                    </TableCell>
                    <TableCell>{getRoleBadge(admin.role)}</TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {new Date(admin.createdAt).toLocaleDateString('en-IN')}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {admin.lastLogin ? (
                        <div className="flex items-center gap-1">
                          <Clock size={12} />
                          {new Date(admin.lastLogin).toLocaleDateString('en-IN')}
                        </div>
                      ) : (
                        <span className="text-gray-400">Never</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDialog(admin)}
                        className="gap-2"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(admin)}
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
        )}
      </div>

      {/* Add New Admin Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Admin' : 'Add New Admin'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {!editingId && (
              <p className="text-sm text-gray-600">
                Create a new admin account. You have <span className="font-semibold">{availableSlots}</span> slot{availableSlots !== 1 ? 's' : ''} available.
              </p>
            )}

            <div>
              <label className="text-sm font-medium text-gray-900">Full Name *</label>
              <Input
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g., John Doe"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900">Email *</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="admin@example.com"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900">Password *</label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900">Confirm Password *</label>
              <Input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="••••••••"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-900">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'super-admin' | 'standard-admin' })}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="standard-admin">Admin (Standard)</option>
                <option value="super-admin">Super Admin</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {formData.role === 'super-admin'
                  ? 'Super Admin has full system control including admin management.'
                  : 'Admin (Standard) has access to core features only.'}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingId ? 'Update Admin' : 'Create Admin'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete Admin?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete <strong>{selectedAdmin?.fullName}</strong>?
            This action cannot be undone.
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

export default AdminAccess;
