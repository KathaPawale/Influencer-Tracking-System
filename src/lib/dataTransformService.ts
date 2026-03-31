/**
 * Data Transform Service
 * Handles data transformation for export operations
 */

export interface CommissionPayout {
  id: string;
  influencer: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  dueDate: string;
  salesGenerated: number;
}

export interface TransformedCommissionData {
  id: string;
  influencer: string;
  amount: number;
  status: string;
  dueDate: string;
  salesGenerated: number;
  formattedAmount: string;
  commissionRate: string;
}

/**
 * Transform commission data for export
 * Adds formatted values and additional calculated fields
 */
export const transformCommissionDataForExport = async (
  data: CommissionPayout[]
): Promise<TransformedCommissionData[]> => {
  return data.map((payout) => {
    // Calculate commission rate (amount / sales * 100)
    const commissionRate = (payout.amount / payout.salesGenerated * 100).toFixed(2);
    
    return {
      id: payout.id,
      influencer: payout.influencer,
      amount: payout.amount,
      status: payout.status.charAt(0).toUpperCase() + payout.status.slice(1),
      dueDate: payout.dueDate,
      salesGenerated: payout.salesGenerated,
      formattedAmount: `₹${payout.amount.toLocaleString('en-IN')}`,
      commissionRate: `${commissionRate}%`,
    };
  });
};

export default {
  transformCommissionDataForExport,
};
