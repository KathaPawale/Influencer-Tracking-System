import jsPDF from 'jspdf';
import 'jspdf-autotable';

declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: {
      finalY: number;
    };
    autoTable: (options: any) => jsPDF;
  }
}

interface TableColumn {
  header: string;
  dataKey: string;
  width?: number;
}

export const generatePDFReport = (
  title: string,
  subtitle: string,
  data: any[],
  columns: TableColumn[],
  filename: string
) => {
  // Create PDF document in landscape mode for better table display
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Set colors
  const primaryColor = [15, 23, 42]; // slate-900
  const accentColor = [59, 130, 246]; // blue-500
  const textColor = [0, 0, 0];
  const lightGray = [243, 244, 246]; // slate-100

  // Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text(title, 15, 20);

  // Subtitle
  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text(subtitle, 15, 27);

  // Report info
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, pageWidth - 15, 15, { align: 'right' });

  // Prepare table data
  const tableBody = data.map((row) =>
    columns.map((col) => {
      const value = row[col.dataKey];
      // Format numbers with currency
      if (typeof value === 'number' && col.dataKey.toLowerCase().includes('revenue')) {
        return `₹${value.toLocaleString('en-IN')}`;
      }
      if (typeof value === 'number' && col.dataKey.toLowerCase().includes('price')) {
        return `₹${value.toLocaleString('en-IN')}`;
      }
      if (typeof value === 'number') {
        return value.toLocaleString('en-IN');
      }
      return value || '-';
    })
  );

  // Generate table
  (doc as any).autoTable({
    head: [columns.map((col) => col.header)],
    body: tableBody,
    startY: 35,
    margin: { left: 12, right: 12 },
    styles: {
      font: 'helvetica',
      fontSize: 10,
      cellPadding: 7,
      overflow: 'linebreak',
      textColor: [0, 0, 0],
    },
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
    },
    bodyStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
    },
    alternateRowStyles: {
      fillColor: lightGray,
    },
    columnStyles: {
      // Right-align numeric columns
      ...(columns.reduce((acc, col, idx) => {
        if (
          col.dataKey.toLowerCase().includes('revenue') ||
          col.dataKey.toLowerCase().includes('price') ||
          col.dataKey.toLowerCase().includes('commission') ||
          col.dataKey.toLowerCase().includes('sales') ||
          col.dataKey.toLowerCase().includes('discount') ||
          col.dataKey.toLowerCase().includes('rate')
        ) {
          acc[idx] = { halign: 'right' };
        }
        return acc;
      }, {} as Record<number, any>)),
    },
    didDrawPage: (data: any) => {
      // Footer
      const pageCount = (doc as any).internal.pages.length - 1;
      const currentPage = data.pageNumber;

      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Page ${currentPage} of ${pageCount}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );

      // Footer line
      doc.setDrawColor(200, 200, 200);
      doc.line(12, pageHeight - 12, pageWidth - 12, pageHeight - 12);
    },
  });

  // Summary section on last page
  if (data.length > 0) {
    const finalY = (doc as any).lastAutoTable.finalY + 15;

    if (finalY < pageHeight - 30) {
      // Add summary box on same page
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.rect(12, finalY - 5, pageWidth - 24, 20, 'F');

      doc.setFontSize(10);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`Total Records: ${data.length}`, 15, finalY + 5);
      doc.text(`Report Date: ${new Date().toLocaleDateString('en-IN')}`, pageWidth - 15, finalY + 5, {
        align: 'right',
      });
    }
  }

  // Save PDF
  doc.save(`${filename}-${Date.now()}.pdf`);
};

// Influencers Report
export const exportInfluencersReport = (influencers: any[]) => {
  const columns: TableColumn[] = [
    { header: 'Name', dataKey: 'name', width: 25 },
    { header: 'Code', dataKey: 'code', width: 15 },
    { header: 'Email', dataKey: 'email', width: 30 },
    { header: 'Phone', dataKey: 'phone', width: 20 },
    { header: 'Discount %', dataKey: 'discount', width: 12 },
    { header: 'Commission %', dataKey: 'commissionRate', width: 15 },
  ];

  generatePDFReport(
    'Influencers Report',
    'Complete list of all active influencers and their commission details',
    influencers,
    columns,
    'influencers-report'
  );
};

// Sales & Revenue Report
export const exportSalesRevenueReport = (data: any[]) => {
  const columns: TableColumn[] = [
    { header: 'Influencer', dataKey: 'influencerName', width: 25 },
    { header: 'Code', dataKey: 'code', width: 15 },
    { header: 'Total Sales', dataKey: 'sales', width: 15 },
    { header: 'Total Revenue', dataKey: 'revenue', width: 25 },
    { header: 'Discount %', dataKey: 'discount', width: 15 },
    { header: 'Avg Commission %', dataKey: 'commissionRate', width: 15 },
  ];

  generatePDFReport(
    'Sales & Revenue Report',
    'Detailed breakdown of sales and revenue by influencer',
    data,
    columns,
    'sales-revenue-report'
  );
};

// Commission Report
export const exportCommissionReport = (data: any[]) => {
  const columns: TableColumn[] = [
    { header: 'Influencer', dataKey: 'influencerName', width: 25 },
    { header: 'Commission Rate', dataKey: 'commissionRate', width: 18 },
    { header: 'Total Sales', dataKey: 'totalSales', width: 15 },
    { header: 'Commission Amount', dataKey: 'commissionAmount', width: 25 },
    { header: 'Status', dataKey: 'status', width: 15 },
  ];

  generatePDFReport(
    'Commission Report',
    'Commission earnings breakdown for all influencers',
    data,
    columns,
    'commission-report'
  );
};

// Analytics Report
export const exportAnalyticsReport = (analyticsData: any) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  const primaryColor = [15, 23, 42];
  const accentColor = [59, 130, 246];
  const textColor = [0, 0, 0];

  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('Analytics Report', 15, 20);

  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('Performance metrics and statistics', 15, 27);

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, pageWidth - 15, 15, { align: 'right' });

  let yPosition = 40;

  // Key Metrics Section
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.text('Key Metrics', 15, yPosition);
  yPosition += 12;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);

  const metrics = [
    {
      label: 'Total Revenue',
      value: `₹${analyticsData.totalRevenue?.toLocaleString('en-IN') || '0'}`,
    },
    { label: 'Total Orders', value: analyticsData.totalOrders?.toLocaleString('en-IN') || '0' },
    { label: 'Total Influencers', value: analyticsData.totalInfluencers?.toLocaleString('en-IN') || '0' },
    {
      label: 'Average Order Value',
      value: `₹${analyticsData.averageOrderValue?.toLocaleString('en-IN') || '0'}`,
    },
  ];

  metrics.forEach((metric) => {
    doc.setFont(undefined, 'normal');
    doc.text(`${metric.label}:`, 20, yPosition);
    doc.setFont(undefined, 'bold');
    doc.text(metric.value, 100, yPosition);
    yPosition += 8;
  });

  yPosition += 8;

  // Influencer Performance Section
  if (analyticsData.influencerPerformance && analyticsData.influencerPerformance.length > 0) {
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text('Top Influencers Performance', 15, yPosition);
    yPosition += 10;

    const perfData = analyticsData.influencerPerformance.slice(0, 10).map((p: any) => [
      p.name || '-',
      p.code || '-',
      p.salesCount?.toString() || '0',
      `₹${p.revenue?.toLocaleString('en-IN') || '0'}`,
      `${p.commissionRate || 0}%`,
    ]);

    (doc as any).autoTable({
      head: [['Influencer', 'Code', 'Sales', 'Revenue', 'Commission %']],
      body: perfData,
      startY: yPosition,
      margin: { left: 15, right: 15 },
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 6,
        textColor: [0, 0, 0],
      },
      headStyles: {
        fillColor: accentColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      bodyStyles: {
        fillColor: [255, 255, 255],
      },
      alternateRowStyles: {
        fillColor: [243, 244, 246],
      },
    });
  }

  doc.save(`analytics-report-${Date.now()}.pdf`);
};

// ============ SALES REPORT ============

export const exportSalesReportPDF = (salesData: any[]) => {
  const doc = new jsPDF('l', 'mm', 'a4'); // landscape mode
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Set colors
  const primaryColor = [15, 23, 42];
  const accentColor = [59, 130, 246];
  const textColor = [0, 0, 0];
  const lightGray = [243, 244, 246];

  // Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('Sales Report', 15, 20);

  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('Complete sales and transaction details', 15, 27);

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, pageWidth - 15, 15, { align: 'right' });

  // Prepare table data
  const tableBody = salesData.map((sale) => [
    (sale.id || sale.orderId || '-').substring(0, 8),
    sale.customer || sale.customerName || '-',
    sale.email || sale.customerEmail || '-',
    sale.service || sale.serviceName || '-',
    `₹${(sale.originalAmount || 0).toLocaleString('en-IN')}`,
    `₹${(sale.discountAmount || 0).toLocaleString('en-IN')}`,
    `₹${(sale.amount || sale.finalPrice || 0).toLocaleString('en-IN')}`,
    sale.couponCode || 'N/A',
    sale.referrer || sale.influencerName || 'Direct',
    `₹${(sale.influencerEarnings || 0).toLocaleString('en-IN')}`,
    sale.date || new Date().toLocaleDateString('en-IN'),
  ]);

  // Generate table
  (doc as any).autoTable({
    head: [['Invoice', 'Customer', 'Email', 'Service', 'Original', 'Discount', 'Final Amount', 'Coupon', 'Referrer', 'Influencer Earnings', 'Date']],
    body: tableBody,
    startY: 35,
    margin: { left: 10, right: 10 },
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 5,
      overflow: 'linebreak',
      textColor: [0, 0, 0],
    },
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
    },
    bodyStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
    },
    alternateRowStyles: {
      fillColor: lightGray,
    },
    columnStyles: {
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      9: { halign: 'right' },
    },
    didDrawPage: (data: any) => {
      const pageCount = (doc as any).internal.pages.length - 1;
      const currentPage = data.pageNumber;

      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Page ${currentPage} of ${pageCount}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );

      doc.setDrawColor(200, 200, 200);
      doc.line(10, pageHeight - 12, pageWidth - 10, pageHeight - 12);
    },
  });

  // Summary
  const finalY = (doc as any).lastAutoTable.finalY + 12;
  if (finalY < pageHeight - 20) {
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(10, finalY - 5, pageWidth - 20, 18, 'F');

    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    
    const totalRevenue = salesData.reduce((sum, s) => sum + (s.amount || s.finalPrice || 0), 0);
    const totalInfluencerEarnings = salesData.reduce((sum, s) => sum + (s.influencerEarnings || 0), 0);
    
    doc.text(`Total Sales: ${salesData.length} | Total Revenue: ₹${totalRevenue.toLocaleString('en-IN')} | Influencer Earnings: ₹${totalInfluencerEarnings.toLocaleString('en-IN')}`, 12, finalY + 4);
  }

  doc.save(`sales-report-${Date.now()}.pdf`);
};

// ============ COMMISSION REPORT ============

export const exportCommissionsReportPDF = (commissionsData: any[]) => {
  const doc = new jsPDF('l', 'mm', 'a4'); // landscape mode
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Set colors
  const primaryColor = [15, 23, 42];
  const accentColor = [59, 130, 246];
  const textColor = [0, 0, 0];
  const lightGray = [243, 244, 246];

  // Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('Commission Report', 15, 20);

  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('Detailed commission breakdown and earnings', 15, 27);

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, pageWidth - 15, 15, { align: 'right' });

  // Prepare table data
  const tableBody = commissionsData.map((comm) => [
    (comm.id || '-').substring(0, 8),
    comm.influencerName || comm.influencer || '-',
    comm.customerName || comm.customer || '-',
    comm.customerEmail || comm.email || '-',
    comm.serviceName || comm.service || '-',
    `₹${(comm.originalPrice || 0).toLocaleString('en-IN')}`,
    `₹${(comm.discountAmount || 0).toLocaleString('en-IN')}`,
    `${comm.discountPercent || comm.discountPercentage || 0}%`,
    comm.couponCode || 'N/A',
    `₹${(comm.orderAmount || comm.finalAmount || 0).toLocaleString('en-IN')}`,
    `${comm.commissionRate || 0}%`,
    `₹${(comm.commissionAmount || 0).toLocaleString('en-IN')}`,
    comm.status || 'pending',
    comm.paymentMethod || 'N/A',
    comm.date || new Date().toLocaleDateString('en-IN'),
  ]);

  // Generate table
  (doc as any).autoTable({
    head: [['ID', 'Influencer', 'Customer', 'Email', 'Service', 'Original', 'Discount', 'Discount %', 'Coupon', 'Final Amount', 'Comm %', 'Commission', 'Status', 'Payment', 'Date']],
    body: tableBody,
    startY: 35,
    margin: { left: 8, right: 8 },
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 4,
      overflow: 'linebreak',
      textColor: [0, 0, 0],
    },
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      fontSize: 8,
    },
    bodyStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
    },
    alternateRowStyles: {
      fillColor: lightGray,
    },
    columnStyles: {
      5: { halign: 'right' },
      6: { halign: 'right' },
      9: { halign: 'right' },
      11: { halign: 'right' },
    },
    didDrawPage: (data: any) => {
      const pageCount = (doc as any).internal.pages.length - 1;
      const currentPage = data.pageNumber;

      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Page ${currentPage} of ${pageCount}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );

      doc.setDrawColor(200, 200, 200);
      doc.line(8, pageHeight - 12, pageWidth - 8, pageHeight - 12);
    },
  });

  // Summary
  const finalY = (doc as any).lastAutoTable.finalY + 12;
  if (finalY < pageHeight - 20) {
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(8, finalY - 5, pageWidth - 16, 18, 'F');

    doc.setFontSize(9);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    
    const totalCommission = commissionsData.reduce((sum, c) => sum + (c.commissionAmount || 0), 0);
    const totalRevenue = commissionsData.reduce((sum, c) => sum + (c.orderAmount || c.finalAmount || 0), 0);
    
    doc.text(`Total Transactions: ${commissionsData.length} | Total Revenue: ₹${totalRevenue.toLocaleString('en-IN')} | Total Commission: ₹${totalCommission.toLocaleString('en-IN')}`, 10, finalY + 4);
  }

  doc.save(`commission-report-${Date.now()}.pdf`);
};
