




import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MoreVertical, Mail, Phone, Calendar, Eye, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const customers = [
  { 
    id: 1, 
    name: 'Amit Sharma', 
    email: 'amit@techstartup.com', 
    phone: '+91 98765 43210',
    company: 'TechStartup Inc',
    totalSpent: 125000,
    orders: 3,
    status: 'active',
    joinedAt: '2024-01-15'
  },
  { 
    id: 2, 
    name: 'Priya Patel', 
    email: 'priya@healthtech.co', 
    phone: '+91 87654 32109',
    company: 'HealthTech Co',
    totalSpent: 89000,
    orders: 2,
    status: 'active',
    joinedAt: '2024-02-20'
  },
  { 
    id: 3, 
    name: 'Rahul Verma', 
    email: 'rahul@fintech.io', 
    phone: '+91 76543 21098',
    company: 'FinTech Solutions',
    totalSpent: 245000,
    orders: 5,
    status: 'vip',
    joinedAt: '2023-11-10'
  },
  { 
    id: 4, 
    name: 'Sneha Gupta', 
    email: 'sneha@edtech.in', 
    phone: '+91 65432 10987',
    company: 'EdTech Startup',
    totalSpent: 67000,
    orders: 1,
    status: 'new',
    joinedAt: '2024-03-05'
  },
  { 
    id: 5, 
    name: 'Vikram Singh', 
    email: 'vikram@agritech.com', 
    phone: '+91 54321 09876',
    company: 'AgriTech Solutions',
    totalSpent: 156000,
    orders: 4,
    status: 'active',
    joinedAt: '2023-12-22'
  },
];

const formatPrice = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'vip':
      return <Badge className="bg-amber-500/20 text-amber-600 hover:bg-amber-500/30">VIP</Badge>;
    case 'active':
      return <Badge className="bg-green-500/20 text-green-600 hover:bg-green-500/30">Active</Badge>;
    case 'new':
      return <Badge className="bg-blue-500/20 text-blue-600 hover:bg-blue-500/30">New</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const AdminCustomers = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExportCustomers = () => {
    const csvContent = "Name,Email,Phone,Company,Total Spent,Orders,Status,Joined\n" +
      filteredCustomers.map(c => `"${c.name}","${c.email}","${c.phone}","${c.company}",${c.totalSpent},${c.orders},${c.status},${c.joinedAt}`).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customers-export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleViewDetails = (customerId: number) => {
    alert(`View details for customer ${customerId}`);
  };

  const handleSendEmail = (email: string) => {
    window.location.href = `mailto:${email}`;
  };

  const handleEditCustomer = (customerId: number) => {
    alert(`Edit customer ${customerId}`);
  };

  const handleDeleteCustomer = (customerId: number) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      alert(`Deleted customer ${customerId}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-muted-foreground">Manage your customer database</p>
        </div>
        <Button onClick={handleExportCustomers} className="bg-primary hover:bg-primary/90">
          Export Customers
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Customers', value: '1,247' },
          { label: 'Active This Month', value: '342' },
          { label: 'VIP Customers', value: '28' },
          { label: 'Avg. Lifetime Value', value: '₹1.2L' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="border-border">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Search and Filter */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" onClick={() => alert('Filters')} className="flex items-center gap-2">
              <Filter size={16} />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <Card className="border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Total Spent</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => (
                <TableRow key={customer.id} className="hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                        {customer.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{customer.name}</p>
                        <p className="text-sm text-muted-foreground">{customer.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{customer.company}</TableCell>
                  <TableCell className="font-medium">{formatPrice(customer.totalSpent)}</TableCell>
                  <TableCell>{customer.orders}</TableCell>
                  <TableCell>{getStatusBadge(customer.status)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(customer.joinedAt).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-border">
                        <DropdownMenuItem onClick={() => handleViewDetails(customer.id)} className="flex items-center gap-2 cursor-pointer">
                          <Eye size={14} /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleSendEmail(customer.email)} className="flex items-center gap-2 cursor-pointer">
                          <Mail size={14} /> Send Email
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditCustomer(customer.id)} className="flex items-center gap-2 cursor-pointer">
                          <Edit size={14} /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeleteCustomer(customer.id)} className="flex items-center gap-2 cursor-pointer text-destructive">
                          <Trash2 size={14} /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCustomers;
