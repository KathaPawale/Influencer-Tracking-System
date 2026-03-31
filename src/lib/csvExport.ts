import * as XLSX from 'xlsx';

interface ExportColumn {
  header: string;
  dataKey: string;
  formatter?: (value: any) => string | number;
}

/**
 * Generate and download CSV file formatted for Excel with professional styling
 */
export const generateCSVReport = (
  data: any[],
  columns: ExportColumn[],
  filename: string
) => {
  // Debug: Log incoming data
  console.log(`📊 CSV Export Started - File: ${filename}`);
  console.log(`📊 Total rows to export:`, data.length);
  console.log(`📊 Columns:`, columns.map(c => c.header));
  console.log(`📊 Raw data sample:`, data.slice(0, 2));

  // Validate data
  if (!data || data.length === 0) {
    console.warn(`⚠️ No data to export for ${filename}`);
    // Create sheet with headers only
    const headers = columns.map((col) => col.header);
    const worksheet = XLSX.utils.aoa_to_sheet([headers]);
    const colWidths = columns.map((col) => ({
      wch: Math.max(col.header.length + 2, 15),
    }));
    worksheet['!cols'] = colWidths;
    
    // Style header row
    for (let col = 0; col < headers.length; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      worksheet[cellAddress].fill = { patternType: 'solid', fgColor: { rgb: 'FF3B82F6' } };
      worksheet[cellAddress].font = { bold: true, color: { rgb: 'FFFFFFFF' } };
      worksheet[cellAddress].alignment = { horizontal: 'center', vertical: 'center' };
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
    XLSX.writeFile(workbook, `${filename}-${Date.now()}.csv`);
    return;
  }

  // Transform data into CSV format
  const csvData = data.map((row, idx) => {
    try {
      return columns.reduce((acc, col) => {
        // Support nested properties with dot notation
        let value = getNestedValue(row, col.dataKey);
        
        // Apply custom formatter if provided
        if (col.formatter) {
          value = col.formatter(value);
        } else {
          // Default formatting
          if (typeof value === 'number') {
            value = value.toLocaleString('en-IN');
          }
        }
        
        acc[col.header] = value !== null && value !== undefined ? value : '';
        return acc;
      }, {} as Record<string, any>);
    } catch (error) {
      console.error(`❌ Error processing row ${idx}:`, error, row);
      // Return empty row on error
      return columns.reduce((acc, col) => {
        acc[col.header] = '';
        return acc;
      }, {} as Record<string, any>);
    }
  });

  console.log(`📊 Transformed rows:`, csvData.length);
  console.log(`📊 Sample transformed data:`, csvData.slice(0, 2));

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(csvData);
  
  // Auto-size columns based on content
  const colWidths = columns.map((col) => ({
    wch: Math.max(col.header.length + 2, 15),
  }));
  worksheet['!cols'] = colWidths;

  // Style header row with professional formatting
  const headerRange = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    if (!worksheet[cellAddress]) continue;
    
    worksheet[cellAddress].fill = { patternType: 'solid', fgColor: { rgb: 'FF3B82F6' } };
    worksheet[cellAddress].font = { bold: true, color: { rgb: 'FFFFFFFF' } };
    worksheet[cellAddress].alignment = { horizontal: 'center', vertical: 'center' };
  }

  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');

  // Save file
  XLSX.writeFile(workbook, `${filename}-${Date.now()}.csv`);
};

/**
 * Helper function to get nested property values using dot notation
 */
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, prop) => current?.[prop], obj);
};

/**
 * Generate and download Excel file with formatting
 */
export const generateExcelReport = (
  title: string,
  data: any[],
  columns: ExportColumn[],
  filename: string
) => {
  // Create workbook with title sheet
  const workbook = XLSX.utils.book_new();

  // Title sheet
  const titleSheet = XLSX.utils.aoa_to_sheet([
    [title],
    [`Generated: ${new Date().toLocaleString('en-IN')}`],
    [],
  ]);
  XLSX.utils.book_append_sheet(workbook, titleSheet, 'Summary');

  // Data sheet
  const csvData = data.map((row) =>
    columns.reduce((acc, col) => {
      // Support nested properties with dot notation
      let value = getNestedValue(row, col.dataKey);
      
      if (col.formatter) {
        value = col.formatter(value);
      } else {
        if (typeof value === 'number' && col.header.toLowerCase().includes('price')) {
          value = value;
        } else if (typeof value === 'number') {
          value = value;
        }
      }
      
      acc[col.header] = value || '';
      return acc;
    }, {} as Record<string, any>)
  );

  const dataSheet = XLSX.utils.json_to_sheet(csvData);
  
  // Auto-size columns
  const colWidths = columns.map((col) => ({
    wch: Math.max(col.header.length + 2, 15),
  }));
  dataSheet['!cols'] = colWidths;

  // Style header row
  const headerRange = XLSX.utils.decode_range(dataSheet['!ref'] || 'A1');
  for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    if (!dataSheet[cellAddress]) continue;
    
    dataSheet[cellAddress].fill = { patternType: 'solid', fgColor: { rgb: 'FF3B82F6' } };
    dataSheet[cellAddress].font = { bold: true, color: { rgb: 'FFFFFFFF' } };
    dataSheet[cellAddress].alignment = { horizontal: 'center', vertical: 'center' };
  }

  XLSX.utils.book_append_sheet(workbook, dataSheet, 'Data');

  // Save file
  XLSX.writeFile(workbook, `${filename}-${Date.now()}.xlsx`);
};

// ============ INFLUENCERS EXPORTS ============

export const exportInfluencersCSV = (influencers: any[]) => {
  const columns: ExportColumn[] = [
    { header: 'Name', dataKey: 'name' },
    { header: 'Code', dataKey: 'code' },
    { header: 'Email', dataKey: 'email' },
    { header: 'Phone', dataKey: 'phone' },
    { header: 'Discount %', dataKey: 'discount' },
    { header: 'Commission %', dataKey: 'commissionRate' },
    { header: 'Tier', dataKey: 'tier' },
  ];

  generateCSVReport(influencers, columns, 'influencers-report');
};

export const exportInfluencersExcel = (influencers: any[]) => {
  const columns: ExportColumn[] = [
    { header: 'Name', dataKey: 'name' },
    { header: 'Code', dataKey: 'code' },
    { header: 'Email', dataKey: 'email' },
    { header: 'Phone', dataKey: 'phone' },
    { header: 'Discount %', dataKey: 'discount' },
    { header: 'Commission %', dataKey: 'commissionRate' },
    { 
      header: 'Total Sales', 
      dataKey: 'sales',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`
    },
    { 
      header: 'Total Revenue', 
      dataKey: 'revenue',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`
    },
    { header: 'Joined Date', dataKey: 'joined' },
    { header: 'Bank Name', dataKey: 'bankDetails.bankName' },
    { header: 'Bank Account Name', dataKey: 'bankDetails.accountName' },
    { header: 'Bank Account Number', dataKey: 'bankDetails.accountNumber' },
    { header: 'IFSC Code', dataKey: 'bankDetails.ifscCode' },
    { header: 'UPI ID', dataKey: 'bankDetails.upiId' },
  ];

  generateExcelReport('Influencers Report', influencers, columns, 'influencers-report');
};

// ============ SALES & REVENUE EXPORTS ============

// ============ SALES EXPORTS (Individual Orders) ============

/**
 * Export individual sales orders as CSV
 * Handles order-level data, not aggregated per influencer
 */
export const exportSalesRevenueCSV = (data: any[]) => {
  const columns: ExportColumn[] = [
    { header: 'Invoice ID', dataKey: 'id' },
    { header: 'Customer', dataKey: 'customer' },
    { header: 'Email', dataKey: 'email' },
    { header: 'Service', dataKey: 'service' },
    {
      header: 'Original Amount',
      dataKey: 'originalAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    {
      header: 'Discount',
      dataKey: 'discountAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    {
      header: 'Final Amount',
      dataKey: 'amount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Coupon Code', dataKey: 'couponCode' },
    { header: 'Referrer', dataKey: 'referrer' },
    {
      header: 'Influencer Earnings',
      dataKey: 'influencerEarnings',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Date', dataKey: 'date' },
  ];

  generateCSVReport(data, columns, 'sales-orders-report');
};

export const exportSalesRevenueExcel = (data: any[]) => {
  const columns: ExportColumn[] = [
    { header: 'Invoice ID', dataKey: 'id' },
    { header: 'Customer', dataKey: 'customer' },
    { header: 'Email', dataKey: 'email' },
    { header: 'Service', dataKey: 'service' },
    {
      header: 'Original Amount',
      dataKey: 'originalAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    {
      header: 'Discount',
      dataKey: 'discountAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    {
      header: 'Final Amount',
      dataKey: 'amount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Coupon Code', dataKey: 'couponCode' },
    { header: 'Referrer', dataKey: 'referrer' },
    {
      header: 'Influencer Earnings',
      dataKey: 'influencerEarnings',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Date', dataKey: 'date' },
  ];

  generateExcelReport('Sales Orders Report', data, columns, 'sales-orders-report');
};

// ============ COMMISSION EXPORTS ============

export const exportCommissionCSV = (data: any[]) => {
  const columns: ExportColumn[] = [
    { header: 'ID', dataKey: 'id' },
    { header: 'Influencer', dataKey: 'influencerName' },
    { header: 'Customer', dataKey: 'customerName' },
    { header: 'Email', dataKey: 'customerEmail' },
    { header: 'Service', dataKey: 'serviceName' },
    {
      header: 'Original Price',
      dataKey: 'originalPrice',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    {
      header: 'Discount Amount',
      dataKey: 'discountAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Discount %', dataKey: 'discountPercent' },
    { header: 'Coupon Code', dataKey: 'couponCode' },
    {
      header: 'Final Amount',
      dataKey: 'orderAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Commission Rate %', dataKey: 'commissionRate' },
    {
      header: 'Commission Amount',
      dataKey: 'commissionAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Tier', dataKey: 'tier' },
    { header: 'Status', dataKey: 'status' },
    { header: 'Payment Method', dataKey: 'paymentMethod' },
    { header: 'Date', dataKey: 'date' },
  ];

  generateCSVReport(data, columns, 'commission-report');
};

export const exportCommissionExcel = (data: any[]) => {
  const columns: ExportColumn[] = [
    { header: 'ID', dataKey: 'id' },
    { header: 'Influencer', dataKey: 'influencerName' },
    { header: 'Customer', dataKey: 'customerName' },
    { header: 'Email', dataKey: 'customerEmail' },
    { header: 'Service', dataKey: 'serviceName' },
    {
      header: 'Original Price',
      dataKey: 'originalPrice',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    {
      header: 'Discount Amount',
      dataKey: 'discountAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Discount %', dataKey: 'discountPercent' },
    { header: 'Coupon Code', dataKey: 'couponCode' },
    {
      header: 'Final Amount',
      dataKey: 'orderAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Commission Rate %', dataKey: 'commissionRate' },
    {
      header: 'Commission Amount',
      dataKey: 'commissionAmount',
      formatter: (val) => `₹${val?.toLocaleString('en-IN') || '0'}`,
    },
    { header: 'Tier', dataKey: 'tier' },
    { header: 'Status', dataKey: 'status' },
    { header: 'Payment Method', dataKey: 'paymentMethod' },
    { header: 'Date', dataKey: 'date' },
  ];

  generateExcelReport('Commission Report', data, columns, 'commission-report');
};

// ============ ANALYTICS EXPORTS ============

export const exportAnalyticsCSV = (analyticsData: any) => {
  const workbook = XLSX.utils.book_new();

  // Summary metrics sheet with styling
  const metricsData = [
    {
      'Metric': 'Total Revenue',
      'Value': `₹${analyticsData.totalRevenue?.toLocaleString('en-IN') || '0'}`,
    },
    {
      'Metric': 'Total Orders',
      'Value': analyticsData.totalOrders?.toLocaleString('en-IN') || '0',
    },
    {
      'Metric': 'Total Influencers',
      'Value': analyticsData.totalInfluencers?.toLocaleString('en-IN') || '0',
    },
    {
      'Metric': 'Average Order Value',
      'Value': `₹${analyticsData.averageOrderValue?.toLocaleString('en-IN') || '0'}`,
    },
  ];

  const summarySheet = XLSX.utils.json_to_sheet(metricsData);
  const colWidths = [{ wch: 25 }, { wch: 25 }];
  summarySheet['!cols'] = colWidths;

  // Style header row
  const headerRange = XLSX.utils.decode_range(summarySheet['!ref'] || 'A1');
  for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    if (!summarySheet[cellAddress]) continue;
    
    summarySheet[cellAddress].fill = { patternType: 'solid', fgColor: { rgb: 'FF3B82F6' } };
    summarySheet[cellAddress].font = { bold: true, color: { rgb: 'FFFFFFFF' } };
    summarySheet[cellAddress].alignment = { horizontal: 'center', vertical: 'center' };
  }

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // Add influencer performance if available
  if (analyticsData.influencerPerformance && analyticsData.influencerPerformance.length > 0) {
    const perfData = analyticsData.influencerPerformance.map((p: any) => ({
      'Influencer': p.name || '-',
      'Code': p.code || '-',
      'Sales': p.salesCount || 0,
      'Revenue': `₹${p.revenue?.toLocaleString('en-IN') || '0'}`,
      'Commission %': p.commissionRate || 0,
    }));

    const perfSheet = XLSX.utils.json_to_sheet(perfData);
    const perfColWidths = [
      { wch: 20 },
      { wch: 12 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
    ];
    perfSheet['!cols'] = perfColWidths;

    // Style header row
    const perfHeaderRange = XLSX.utils.decode_range(perfSheet['!ref'] || 'A1');
    for (let col = perfHeaderRange.s.c; col <= perfHeaderRange.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!perfSheet[cellAddress]) continue;
      
      perfSheet[cellAddress].fill = { patternType: 'solid', fgColor: { rgb: 'FF3B82F6' } };
      perfSheet[cellAddress].font = { bold: true, color: { rgb: 'FFFFFFFF' } };
      perfSheet[cellAddress].alignment = { horizontal: 'center', vertical: 'center' };
    }

    XLSX.utils.book_append_sheet(workbook, perfSheet, 'Performance');
  }

  XLSX.writeFile(workbook, `analytics-report-${Date.now()}.csv`);
};

export const exportAnalyticsExcel = (analyticsData: any) => {
  const workbook = XLSX.utils.book_new();

  // Summary sheet
  const metricsData = [
    {
      'Metric': 'Total Revenue',
      'Value': `₹${analyticsData.totalRevenue?.toLocaleString('en-IN') || '0'}`,
    },
    {
      'Metric': 'Total Orders',
      'Value': analyticsData.totalOrders?.toLocaleString('en-IN') || '0',
    },
    {
      'Metric': 'Total Influencers',
      'Value': analyticsData.totalInfluencers?.toLocaleString('en-IN') || '0',
    },
    {
      'Metric': 'Average Order Value',
      'Value': `₹${analyticsData.averageOrderValue?.toLocaleString('en-IN') || '0'}`,
    },
  ];

  const summarySheet = XLSX.utils.json_to_sheet(metricsData);
  const colWidths = [{ wch: 25 }, { wch: 25 }];
  summarySheet['!cols'] = colWidths;
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // Influencer Performance sheet
  if (analyticsData.influencerPerformance && analyticsData.influencerPerformance.length > 0) {
    const perfData = analyticsData.influencerPerformance.map((p: any) => ({
      'Influencer': p.name || '-',
      'Code': p.code || '-',
      'Sales': p.salesCount || 0,
      'Revenue': `₹${p.revenue?.toLocaleString('en-IN') || '0'}`,
      'Commission %': p.commissionRate || 0,
    }));

    const perfSheet = XLSX.utils.json_to_sheet(perfData);
    const perfColWidths = [
      { wch: 20 },
      { wch: 12 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
    ];
    perfSheet['!cols'] = perfColWidths;

    XLSX.utils.book_append_sheet(workbook, perfSheet, 'Performance');
  }

  XLSX.writeFile(workbook, `analytics-report-${Date.now()}.xlsx`);
};
