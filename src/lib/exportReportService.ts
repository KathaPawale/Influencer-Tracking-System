import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

export interface ExportOptions {
  filename?: string;
  title?: string;
  headers?: string[];
  data: Record<string, any>[];
}

/**
 * Export Report Service
 * Handles exporting data to CSV, Excel (.xlsx), and PDF formats
 */
export const exportReportService = {
  /**
   * Export data as CSV
   * Opens in any spreadsheet application
   */
  exportAsCSV(options: ExportOptions) {
    const { filename = 'export', headers, data } = options;

    if (!data || data.length === 0) {
      alert('No data to export');
      return;
    }

    // Get headers from data keys if not provided
    const cols = headers || Object.keys(data[0]);

    // Create CSV content
    const csvContent = [
      // Headers
      cols.map((col) => `"${col}"`).join(','),
      // Data rows
      ...data.map((row) =>
        cols
          .map((col) => {
            const value = row[col];
            // Escape quotes and wrap in quotes
            return `"${String(value ?? '').replace(/"/g, '""')}"`;
          })
          .join(',')
      ),
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    this._downloadFile(blob, `${filename}.csv`);
  },

  /**
   * Export data as Excel (.xlsx)
   * Full Excel workbook with auto-sized columns and formatting
   */
  exportAsExcel(options: ExportOptions) {
    const { filename = 'export', title, headers, data } = options;

    if (!data || data.length === 0) {
      alert('No data to export');
      return;
    }

    // Get headers from data keys if not provided
    const cols = headers || Object.keys(data[0]);

    // Prepare data for Excel
    const excelData = [
      ...(title ? [[title], []] : []), // Add title if provided
      [cols], // Headers
      ...data.map((row) => cols.map((col) => row[col] ?? '')), // Data rows
    ];

    // Create workbook and worksheet
    const worksheet = XLSX.utils.aoa_to_sheet(excelData);

    // Auto-size columns
    const maxWidth = 50;
    const colWidths = cols.map((col) => {
      let maxLen = col.length;
      data.forEach((row) => {
        const cellValue = String(row[col] ?? '');
        maxLen = Math.max(maxLen, cellValue.length);
      });
      return { wch: Math.min(maxLen + 2, maxWidth) };
    });
    worksheet['!cols'] = colWidths;

    // Add title formatting if provided
    if (title) {
      if (!worksheet['A1']) worksheet['A1'] = {};
      worksheet['A1'].s = {
        font: { bold: true, sz: 14 },
        fill: { fgColor: { rgb: 'FFFF00' } },
      };
    }

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');

    // Download
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  },

  /**
   * Export data as PDF
   * Formatted printable report with tables
   */
  exportAsPDF(options: ExportOptions) {
    const { filename = 'export', title, headers, data } = options;

    if (!data || data.length === 0) {
      alert('No data to export');
      return;
    }

    // Get headers from data keys if not provided
    const cols = headers || Object.keys(data[0]);

    // Create PDF document
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;

    let yPosition = margin;
    const lineHeight = 6;
    const pageBottom = pageHeight - margin;

    // Add title if provided
    if (title) {
      doc.setFontSize(16);
      doc.text(title, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;
    }

    // Add timestamp
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, yPosition);
    yPosition += 8;

    // Add table
    const tableData = [
      cols, // Headers
      ...data.map((row) => cols.map((col) => String(row[col] ?? ''))),
    ];

    // Calculate column width
    const colWidth = (pageWidth - 2 * margin) / cols.length;

    // Header styling
    doc.setFillColor(41, 128, 185); // Blue background
    doc.setTextColor(255, 255, 255); // White text
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');

    // Draw headers
    cols.forEach((col, index) => {
      const x = margin + index * colWidth;
      doc.rect(x, yPosition, colWidth, lineHeight, 'F');
      doc.text(col, x + 1, yPosition + 4);
    });

    yPosition += lineHeight;

    // Draw data rows
    doc.setTextColor(0);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);

    data.forEach((row, rowIndex) => {
      // Check if we need a new page
      if (yPosition + lineHeight > pageBottom) {
        doc.addPage();
        yPosition = margin;

        // Repeat headers on new page
        doc.setFillColor(41, 128, 185);
        doc.setTextColor(255, 255, 255);
        doc.setFont(undefined, 'bold');
        cols.forEach((col, index) => {
          const x = margin + index * colWidth;
          doc.rect(x, yPosition, colWidth, lineHeight, 'F');
          doc.text(col, x + 1, yPosition + 4);
        });
        yPosition += lineHeight;
        doc.setTextColor(0);
        doc.setFont(undefined, 'normal');
      }

      // Alternate row colors
      if (rowIndex % 2 === 0) {
        doc.setFillColor(245, 245, 245);
        cols.forEach((_, index) => {
          const x = margin + index * colWidth;
          doc.rect(x, yPosition, colWidth, lineHeight, 'F');
        });
      }

      // Draw cells
      cols.forEach((col, index) => {
        const x = margin + index * colWidth;
        const cellText = String(row[col] ?? '');
        doc.text(cellText, x + 1, yPosition + 4);
      });

      yPosition += lineHeight;
    });

    // Save PDF
    doc.save(`${filename}.pdf`);
  },

  /**
   * Export data with multiple format support
   * User can choose format from dialog
   */
  exportWithPrompt(options: ExportOptions) {
    const formats = [
      { label: 'CSV', value: 'csv' },
      { label: 'Excel (.xlsx)', value: 'xlsx' },
      { label: 'PDF', value: 'pdf' },
    ];

    const format = prompt(
      `Choose export format:\n${formats.map((f) => `${f.value.toUpperCase()}: ${f.label}`).join('\n')}`,
      'csv'
    );

    if (!format) return;

    switch (format.toLowerCase()) {
      case 'xlsx':
      case 'excel':
        this.exportAsExcel(options);
        break;
      case 'pdf':
        this.exportAsPDF(options);
        break;
      case 'csv':
      default:
        this.exportAsCSV(options);
    }
  },

  /**
   * Helper function to download file
   */
  _downloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  /**
   * Export analytics data
   */
  async exportAnalytics(
    analyticsData: Record<string, any>[],
    format: 'csv' | 'xlsx' | 'pdf' = 'csv'
  ) {
    const options: ExportOptions = {
      filename: `analytics-${new Date().toISOString().split('T')[0]}`,
      title: 'Analytics Report',
      data: analyticsData,
    };

    switch (format) {
      case 'xlsx':
        this.exportAsExcel(options);
        break;
      case 'pdf':
        this.exportAsPDF(options);
        break;
      case 'csv':
      default:
        this.exportAsCSV(options);
    }
  },

  /**
   * Export sales data
   */
  async exportSales(salesData: Record<string, any>[], format: 'csv' | 'xlsx' | 'pdf' = 'csv') {
    const options: ExportOptions = {
      filename: `sales-${new Date().toISOString().split('T')[0]}`,
      title: 'Sales Report',
      data: salesData,
      headers: ['Date', 'Product', 'Amount', 'Referrer', 'Status'],
    };

    switch (format) {
      case 'xlsx':
        this.exportAsExcel(options);
        break;
      case 'pdf':
        this.exportAsPDF(options);
        break;
      case 'csv':
      default:
        this.exportAsCSV(options);
    }
  },

  /**
   * Export commissions data
   */
  async exportCommissions(
    commissionsData: Record<string, any>[],
    format: 'csv' | 'xlsx' | 'pdf' = 'csv'
  ) {
    const options: ExportOptions = {
      filename: `commissions-${new Date().toISOString().split('T')[0]}`,
      title: 'Commissions Report',
      data: commissionsData,
      headers: ['Influencer', 'Order', 'Amount', 'Commission', 'Status', 'Date'],
    };

    switch (format) {
      case 'xlsx':
        this.exportAsExcel(options);
        break;
      case 'pdf':
        this.exportAsPDF(options);
        break;
      case 'csv':
      default:
        this.exportAsCSV(options);
    }
  },

  /**
   * Export influencer data
   */
  async exportInfluencers(
    influencersData: Record<string, any>[],
    format: 'csv' | 'xlsx' | 'pdf' = 'csv'
  ) {
    const options: ExportOptions = {
      filename: `influencers-${new Date().toISOString().split('T')[0]}`,
      title: 'Influencers Report',
      data: influencersData,
      headers: ['Name', 'Code', 'Tier', 'Sales', 'Revenue', 'Status'],
    };

    switch (format) {
      case 'xlsx':
        this.exportAsExcel(options);
        break;
      case 'pdf':
        this.exportAsPDF(options);
        break;
      case 'csv':
      default:
        this.exportAsCSV(options);
    }
  },

  /**
   * Export with automatic data transformation and real names
   * Combines transformation + export in one call
   */
  async exportWithTransform(
    data: Record<string, any>[],
    transformFn: (data: Record<string, any>[]) => Promise<Record<string, any>[]>,
    options: Omit<ExportOptions, 'data'> & { format?: 'csv' | 'xlsx' | 'pdf' }
  ) {
    try {
      const transformedData = await transformFn(data);
      const exportOptions: ExportOptions = {
        ...options,
        data: transformedData,
      };

      const format = options.format || 'xlsx';
      switch (format) {
        case 'xlsx':
          this.exportAsExcel(exportOptions);
          break;
        case 'pdf':
          this.exportAsPDF(exportOptions);
          break;
        case 'csv':
        default:
          this.exportAsCSV(exportOptions);
      }
    } catch (error) {
      console.error('Error exporting with transform:', error);
      alert('Failed to export. Please try again.');
    }
  },
};

export default exportReportService;
