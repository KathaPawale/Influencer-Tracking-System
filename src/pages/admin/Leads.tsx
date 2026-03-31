import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MoreVertical, Phone, Mail, MessageSquare, UserPlus, Star, StarOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
import { adminOperations } from '@/lib/adminOperations';
import { analytics } from '@/lib/analyticsService';

const leads = [
  { 
    id: 1, 
    name: 'Karan Mehta',
    email: 'karan@startup.io',
    phone: '+91 98765 11111',
    company: 'NextGen AI',
    source: 'Website',
    status: 'hot',
    interest: 'Pitch Deck + Investor Connect',
    createdAt: '2024-03-15',
    starred: true
  },
  { 
    id: 2, 
    name: 'Neha Kapoor',
    email: 'neha@financeapp.com',
    phone: '+91 87654 22222',
    company: 'FinanceApp',
    source: 'Referral',
    status: 'warm',
    interest: 'Financial Model',
    createdAt: '2024-03-14',
    starred: false
  },
  { 
    id: 3, 
    name: 'Arjun Reddy',
    email: 'arjun@healthplus.in',
    phone: '+91 76543 33333',
    company: 'HealthPlus',
    source: 'LinkedIn',
    status: 'cold',
    interest: 'Business Plan',
    createdAt: '2024-03-13',
    starred: false
  },
  { 
    id: 4, 
    name: 'Divya Shah',
    email: 'divya@edulearn.com',
    phone: '+91 65432 44444',
    company: 'EduLearn',
    source: 'Contact Form',
    status: 'hot',
    interest: 'Complete Bundle',
    createdAt: '2024-03-12',
    starred: true
  },
  { 
    id: 5, 
    name: 'Rohit Kumar',
    email: 'rohit@logisticspro.com',
    phone: '+91 54321 55555',
    company: 'LogisticsPro',
    source: 'Google Ads',
    status: 'warm',
    interest: 'Valuation Report',
    createdAt: '2024-03-11',
    starred: false
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'hot':
      return <Badge className="bg-red-500/20 text-red-600 hover:bg-red-500/30">🔥 Hot</Badge>;
    case 'warm':
      return <Badge className="bg-amber-500/20 text-amber-600 hover:bg-amber-500/30">☀️ Warm</Badge>;
    case 'cold':
      return <Badge className="bg-blue-500/20 text-blue-600 hover:bg-blue-500/30">❄️ Cold</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getSourceBadge = (source: string) => {
  const colors: Record<string, string> = {
    'Website': 'bg-primary/20 text-primary',
    'Referral': 'bg-green-500/20 text-green-600',
    'LinkedIn': 'bg-blue-600/20 text-blue-600',
    'Contact Form': 'bg-purple-500/20 text-purple-600',
    'Google Ads': 'bg-amber-500/20 text-amber-600',
  };
  return <Badge className={colors[source] || 'bg-muted text-muted-foreground'}>{source}</Badge>;
};

const AdminLeads = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [leadsList, setLeadsList] = useState(leads);
  const [isLoading, setIsLoading] = useState(false);

  // Track page view
  useEffect(() => {
    analytics.trackEvent({
      eventType: 'page_view',
      eventName: 'Admin Leads Page Loaded',
      data: { page: 'admin/leads' }
    });
  }, []);

  const filteredLeads = leadsList.filter(lead =>
    lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleStar = (id: number) => {
    analytics.trackButtonClick('Toggle Star Lead', { leadId: id });
    setLeadsList(prev => prev.map(lead => 
      lead.id === id ? { ...lead, starred: !lead.starred } : lead
    ));
  };

  const handleAddLead = () => {
    analytics.trackButtonClick('Add New Lead');
    alert('Add new lead form');
  };

  const handleFilterClick = () => {
    analytics.trackButtonClick('Filter Leads');
    alert('Filter leads');
  };

  const handleCall = (leadId: number, phone: string, name: string) => {
    analytics.trackButtonClick('Call Lead', { leadId, phone });
    alert(`Calling ${phone}`);
  };

  const handleSendEmail = (leadId: number, email: string, name: string) => {
    analytics.trackButtonClick('Email Lead', { leadId, email });
    window.location.href = `mailto:${email}`;
  };

  const handleAddNote = (leadId: number, leadName: string) => {
    analytics.trackButtonClick('Add Note to Lead', { leadId });
    alert(`Add note for ${leadName}`);
  };

  const handleUpdateLeadStatus = async (leadId: number, newStatus: string, leadName: string) => {
    try {
      setIsLoading(true);
      const statusMap: Record<string, any> = {
        'contacted': 'contacted',
        'qualified': 'qualified',
        'negotiating': 'negotiating',
        'converted': 'converted',
        'lost': 'lost'
      };
      
      await adminOperations.leads.updateLeadStatus(
        leadId.toString(),
        statusMap[newStatus],
        newStatus
      );
      
      // Update local state
      setLeadsList(prev => prev.map(lead =>
        lead.id === leadId ? { ...lead, status: newStatus } : lead
      ));
    } catch (error) {
      console.error('Failed to update lead status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConvertLead = async (leadId: number, leadName: string) => {
    try {
      setIsLoading(true);
      await adminOperations.leads.convertLead(leadId.toString(), leadName);
      setLeadsList(prev => prev.map(lead =>
        lead.id === leadId ? { ...lead, status: 'converted' } : lead
      ));
    } catch (error) {
      console.error('Failed to convert lead:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendFollowup = async (leadId: number, email: string, leadName: string) => {
    try {
      setIsLoading(true);
      await adminOperations.leads.sendFollowupEmail(leadId.toString(), email);
    } catch (error) {
      console.error('Failed to send followup:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Lead Management</h1>
          <p className="text-muted-foreground">Track and manage potential customers</p>
        </div>
        <Button 
          onClick={handleAddLead} 
          disabled={isLoading}
          className="bg-primary hover:bg-primary/90 flex items-center gap-2"
        >
          <UserPlus size={16} />
          {isLoading ? 'Loading...' : 'Add Lead'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Leads', value: '847', color: 'text-foreground' },
          { label: 'Hot Leads', value: '124', color: 'text-red-600' },
          { label: 'Warm Leads', value: '289', color: 'text-amber-600' },
          { label: 'Conversion Rate', value: '18.5%', color: 'text-green-600' },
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
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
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
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={handleFilterClick} variant="outline" className="flex items-center gap-2">
              <Filter size={16} />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Leads Table */}
      <Card className="border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Lead</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Interest</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow key={lead.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => toggleStar(lead.id)}
                    >
                      {lead.starred ? (
                        <Star size={16} className="text-amber-500 fill-amber-500" />
                      ) : (
                        <StarOff size={16} className="text-muted-foreground" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{lead.name}</p>
                      <p className="text-sm text-muted-foreground">{lead.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{lead.company}</TableCell>
                  <TableCell className="max-w-[150px] truncate text-muted-foreground">
                    {lead.interest}
                  </TableCell>
                  <TableCell>{getSourceBadge(lead.source)}</TableCell>
                  <TableCell>{getStatusBadge(lead.status)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(lead.createdAt).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'short' 
                    })}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isLoading}>
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-border w-56">
                        <DropdownMenuItem onClick={() => handleCall(lead.id, lead.phone, lead.name)} className="flex items-center gap-2 cursor-pointer">
                          <Phone size={14} /> Call
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleSendEmail(lead.id, lead.email, lead.name)} className="flex items-center gap-2 cursor-pointer">
                          <Mail size={14} /> Email
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleSendFollowup(lead.id, lead.email, lead.name)} className="flex items-center gap-2 cursor-pointer text-blue-600">
                          <MessageSquare size={14} /> Send Followup
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleAddNote(lead.id, lead.name)} className="flex items-center gap-2 cursor-pointer">
                          <MessageSquare size={14} /> Add Note
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleUpdateLeadStatus(lead.id, 'contacted', lead.name)}
                          className="flex items-center gap-2 cursor-pointer text-amber-600"
                        >
                          ✓ Mark Contacted
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleUpdateLeadStatus(lead.id, 'qualified', lead.name)}
                          className="flex items-center gap-2 cursor-pointer text-blue-600"
                        >
                          ✓✓ Mark Qualified
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleConvertLead(lead.id, lead.name)}
                          className="flex items-center gap-2 cursor-pointer text-green-600"
                        >
                          ✓✓✓ Convert to Customer
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleUpdateLeadStatus(lead.id, 'lost', lead.name)}
                          className="flex items-center gap-2 cursor-pointer text-red-600"
                        >
                          ✗ Mark Lost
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

export default AdminLeads;
