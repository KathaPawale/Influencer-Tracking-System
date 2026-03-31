import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wallet, Clock, CheckCircle2, AlertCircle, ChevronRight, Download, Loader2 } from 'lucide-react';
import exportReportService from '@/lib/exportReportService';
import { transformCommissionDataForExport } from '@/lib/dataTransformService';

interface CommissionPayout {
  id: string;
  influencer: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  dueDate: string;
  salesGenerated: number;
}

const commissionPayouts: CommissionPayout[] = [
  { id: '1', influencer: 'Gina Kshlerin', amount: 28780, status: 'overdue', dueDate: '2024-01-15', salesGenerated: 143900 },
  { id: '2', influencer: 'Joshua Powlowski', amount: 5000, status: 'pending', dueDate: '2024-02-01', salesGenerated: 25000 },
  { id: '3', influencer: 'Sarah Smith', amount: 3700, status: 'pending', dueDate: '2024-02-01', salesGenerated: 18500 },
  { id: '4', influencer: 'Mike Johnson', amount: 2480, status: 'paid', dueDate: '2024-01-01', salesGenerated: 12400 },
  { id: '5', influencer: 'John Doe', amount: 1780, status: 'paid', dueDate: '2024-01-01', salesGenerated: 8900 },
];

const formatCurrency = (value: number) => {
  return `₹${value.toLocaleString('en-IN')}`;
};

const CommissionSection = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [processingPayoutId, setProcessingPayoutId] = useState<string | null>(null);
  const [payouts, setPayouts] = useState<CommissionPayout[]>(commissionPayouts);

  const getStatusBadge = (status: CommissionPayout['status']) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Paid</Badge>;
      case 'overdue':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Overdue</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">Pending</Badge>;
    }
  };

  const handleExportReport = async () => {
    try {
      setIsExporting(true);
      
      // Transform commission data to include original data and real names
      const transformedData = await transformCommissionDataForExport(payouts);

      // Export to Excel with original and real names
      exportReportService.exportAsExcel({
        filename: `commission-report-${new Date().toISOString().split('T')[0]}`,
        title: 'Commission Payouts Report',
        data: transformedData,
      });
    } catch (error) {
      console.error('Error exporting commission report:', error);
      alert('Failed to export report. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const totalPending = payouts.filter(p => p.status === 'pending').reduce((acc, curr) => acc + curr.amount, 0);
  const totalOverdue = payouts.filter(p => p.status === 'overdue').reduce((acc, curr) => acc + curr.amount, 0);
  const totalPaid = payouts.filter(p => p.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);

  // Handle payment processing
  const handlePayNow = async (payoutId: string) => {
    const payout = payouts.find(p => p.id === payoutId);
    if (!payout) return;

    // Confirm payment
    const confirmed = window.confirm(
      `Process payment of ${formatCurrency(payout.amount)} to ${payout.influencer}?`
    );

    if (!confirmed) return;

    setProcessingPayoutId(payoutId);

    try {
      // Simulate API call (replace with actual payment processing)
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Update payout status to paid
      setPayouts(prevPayouts =>
        prevPayouts.map(p =>
          p.id === payoutId ? { ...p, status: 'paid' } : p
        )
      );

      // Show success message
      alert(`✅ Payment of ${formatCurrency(payout.amount)} processed successfully for ${payout.influencer}`);
    } catch (error) {
      console.error('Payment processing error:', error);
      alert('❌ Payment processing failed. Please try again.');
    } finally {
      setProcessingPayoutId(null);
    }
  };

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Commission Management
          </CardTitle>
          <p className="text-sm text-muted-foreground">Track and manage influencer payouts</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2"
          onClick={handleExportReport}
          disabled={isExporting}
        >
          <Download className="w-4 h-4" />
          {isExporting ? 'Exporting...' : 'Export Report'}
        </Button>
      </CardHeader>
      <CardContent>
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-sm text-yellow-700">Pending</p>
                <p className="text-xl font-bold text-yellow-800">{formatCurrency(totalPending)}</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-red-50 border border-red-200">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-sm text-red-700">Overdue</p>
                <p className="text-xl font-bold text-red-800">{formatCurrency(totalOverdue)}</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-green-50 border border-green-200">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-green-700">Paid (This Month)</p>
                <p className="text-xl font-bold text-green-800">{formatCurrency(totalPaid)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Payouts Table */}
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 text-sm font-medium text-muted-foreground">Influencer</th>
                <th className="text-left p-3 text-sm font-medium text-muted-foreground">Sales Generated</th>
                <th className="text-left p-3 text-sm font-medium text-muted-foreground">Commission</th>
                <th className="text-left p-3 text-sm font-medium text-muted-foreground">Due Date</th>
                <th className="text-left p-3 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-right p-3 text-sm font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((payout) => (
                <tr key={payout.id} className="border-t border-border hover:bg-muted/20 transition-colors">
                  <td className="p-3">
                    <span className="font-medium text-foreground">{payout.influencer}</span>
                  </td>
                  <td className="p-3 text-muted-foreground">{formatCurrency(payout.salesGenerated)}</td>
                  <td className="p-3 font-semibold text-foreground">{formatCurrency(payout.amount)}</td>
                  <td className="p-3 text-muted-foreground">{payout.dueDate}</td>
                  <td className="p-3">{getStatusBadge(payout.status)}</td>
                  <td className="p-3 text-right">
                    {payout.status !== 'paid' && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="gap-1 bg-orange-500 hover:bg-orange-600 text-white border-none"
                        onClick={() => handlePayNow(payout.id)}
                        disabled={processingPayoutId === payout.id}
                      >
                        {processingPayoutId === payout.id ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            Pay Now <ChevronRight className="w-3 h-3" />
                          </>
                        )}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommissionSection;
