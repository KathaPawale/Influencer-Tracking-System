import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, BarChart3, Users, DollarSign, Calendar, ChevronDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const reports = [
  {
    id: 1,
    name: 'Monthly Sales Report',
    description: 'Comprehensive sales data including revenue, orders, and trends',
    icon: DollarSign,
    color: 'bg-green-500/20 text-green-600',
    lastGenerated: '2024-03-15',
    format: 'PDF, Excel'
  },
  {
    id: 2,
    name: 'Customer Analytics Report',
    description: 'Customer behavior, lifetime value, and segmentation analysis',
    icon: Users,
    color: 'bg-blue-500/20 text-blue-600',
    lastGenerated: '2024-03-14',
    format: 'PDF, Excel'
  },
  {
    id: 3,
    name: 'Revenue Breakdown Report',
    description: 'Revenue by service, payment method, and time period',
    icon: BarChart3,
    color: 'bg-primary/20 text-primary',
    lastGenerated: '2024-03-13',
    format: 'PDF, Excel'
  },
  {
    id: 4,
    name: 'Influencer Performance Report',
    description: 'Affiliate sales, commission tracking, and ROI analysis',
    icon: Users,
    color: 'bg-purple-500/20 text-purple-600',
    lastGenerated: '2024-03-12',
    format: 'PDF, Excel'
  },
  {
    id: 5,
    name: 'Lead Conversion Report',
    description: 'Lead sources, conversion rates, and funnel analysis',
    icon: FileText,
    color: 'bg-amber-500/20 text-amber-600',
    lastGenerated: '2024-03-11',
    format: 'PDF'
  },
];

const quickStats = [
  { label: 'Reports Generated This Month', value: '24', icon: FileText },
  { label: 'Total Downloads', value: '156', icon: Download },
  { label: 'Scheduled Reports', value: '5', icon: Calendar },
];

const AdminReports = () => {
  const [dateRange, setDateRange] = useState('this-month');

  const handleDownload = (reportName: string, format: string) => {
    // Mock download functionality
    console.log(`Downloading ${reportName} as ${format}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground">Generate and download business reports</p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="this-week">This Week</SelectItem>
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="this-quarter">This Quarter</SelectItem>
            <SelectItem value="this-year">This Year</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="border-border">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Available Reports */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Available Reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {reports.map((report, index) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-border hover:border-primary/30 transition-colors gap-4"
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg ${report.color} flex items-center justify-center shrink-0`}>
                  <report.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">{report.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <Badge variant="outline" className="text-xs">
                      {report.format}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Last generated: {new Date(report.lastGenerated).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(report.name, 'PDF')}
                  className="flex items-center gap-2"
                >
                  <Download size={14} />
                  PDF
                </Button>
                {report.format.includes('Excel') && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(report.name, 'Excel')}
                    className="flex items-center gap-2"
                  >
                    <Download size={14} />
                    Excel
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>

      {/* Custom Report Builder */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Custom Report Builder</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-medium text-foreground mb-2">Build Custom Reports</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
              Create tailored reports by selecting specific metrics, date ranges, and visualization preferences.
            </p>
            <Button className="bg-primary hover:bg-primary/90">
              Create Custom Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminReports;
