import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MoreVertical, MessageSquare, Clock, CheckCircle, AlertCircle, User } from 'lucide-react';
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

const tickets = [
  {
    id: 'TKT-001',
    subject: 'Need help with my pitch deck revisions',
    customer: 'Amit Sharma',
    email: 'amit@techstartup.com',
    priority: 'high',
    status: 'open',
    category: 'Service Delivery',
    createdAt: '2024-03-15T10:30:00',
    lastReply: '2 hours ago'
  },
  {
    id: 'TKT-002',
    subject: 'Payment failed but amount deducted',
    customer: 'Priya Patel',
    email: 'priya@healthtech.co',
    priority: 'urgent',
    status: 'in_progress',
    category: 'Payment',
    createdAt: '2024-03-15T09:15:00',
    lastReply: '30 mins ago'
  },
  {
    id: 'TKT-003',
    subject: 'Request for additional investor contacts',
    customer: 'Rahul Verma',
    email: 'rahul@fintech.io',
    priority: 'medium',
    status: 'pending',
    category: 'Investor Connect',
    createdAt: '2024-03-14T16:45:00',
    lastReply: '1 day ago'
  },
  {
    id: 'TKT-004',
    subject: 'How to update my company details?',
    customer: 'Sneha Gupta',
    email: 'sneha@edtech.in',
    priority: 'low',
    status: 'resolved',
    category: 'Account',
    createdAt: '2024-03-14T11:20:00',
    lastReply: 'Resolved'
  },
  {
    id: 'TKT-005',
    subject: 'Scheduling issue for consultation call',
    customer: 'Vikram Singh',
    email: 'vikram@agritech.com',
    priority: 'medium',
    status: 'open',
    category: 'Scheduling',
    createdAt: '2024-03-13T14:00:00',
    lastReply: '5 hours ago'
  },
];

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case 'urgent':
      return <Badge className="bg-red-500/20 text-red-600 hover:bg-red-500/30">🔴 Urgent</Badge>;
    case 'high':
      return <Badge className="bg-orange-500/20 text-orange-600 hover:bg-orange-500/30">🟠 High</Badge>;
    case 'medium':
      return <Badge className="bg-amber-500/20 text-amber-600 hover:bg-amber-500/30">🟡 Medium</Badge>;
    case 'low':
      return <Badge className="bg-green-500/20 text-green-600 hover:bg-green-500/30">🟢 Low</Badge>;
    default:
      return <Badge variant="secondary">{priority}</Badge>;
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'open':
      return (
        <Badge className="bg-blue-500/20 text-blue-600 hover:bg-blue-500/30 flex items-center gap-1">
          <AlertCircle size={12} /> Open
        </Badge>
      );
    case 'in_progress':
      return (
        <Badge className="bg-amber-500/20 text-amber-600 hover:bg-amber-500/30 flex items-center gap-1">
          <Clock size={12} /> In Progress
        </Badge>
      );
    case 'pending':
      return (
        <Badge className="bg-purple-500/20 text-purple-600 hover:bg-purple-500/30 flex items-center gap-1">
          <Clock size={12} /> Pending
        </Badge>
      );
    case 'resolved':
      return (
        <Badge className="bg-green-500/20 text-green-600 hover:bg-green-500/30 flex items-center gap-1">
          <CheckCircle size={12} /> Resolved
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const AdminSupport = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = 
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    return matchesSearch && ticket.status === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-muted-foreground">Manage customer support requests</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Open Tickets', value: '23', color: 'text-blue-600' },
          { label: 'In Progress', value: '12', color: 'text-amber-600' },
          { label: 'Resolved Today', value: '8', color: 'text-green-600' },
          { label: 'Avg. Response Time', value: '2.4h', color: 'text-foreground' },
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
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {['all', 'open', 'in_progress', 'pending', 'resolved'].map((status) => (
                <Button
                  key={status}
                  variant={filter === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(status)}
                  className={filter === status ? 'bg-primary' : ''}
                >
                  {status === 'in_progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tickets List */}
      <div className="space-y-4">
        {filteredTickets.map((ticket, index) => (
          <motion.div
            key={ticket.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-sm text-primary">{ticket.id}</span>
                      {getPriorityBadge(ticket.priority)}
                      {getStatusBadge(ticket.status)}
                      <Badge variant="outline" className="text-xs">
                        {ticket.category}
                      </Badge>
                    </div>
                    <h3 className="font-medium text-foreground mb-2">{ticket.subject}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User size={14} />
                        {ticket.customer}
                      </div>
                      <span>•</span>
                      <span>{ticket.email}</span>
                      <span>•</span>
                      <span>Last reply: {ticket.lastReply}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="flex items-center gap-2">
                      <MessageSquare size={14} />
                      Reply
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-border">
                        <DropdownMenuItem className="cursor-pointer">View Details</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer">Assign to Agent</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer">Change Priority</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer text-green-600">Mark Resolved</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AdminSupport;
