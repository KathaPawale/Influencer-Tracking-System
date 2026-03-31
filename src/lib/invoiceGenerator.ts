// Professional Invoice PDF Generator with jsPDF
import jsPDF from 'jspdf';
import { toast } from 'sonner';

export interface InvoiceData {
  orderId: string;
  customerName: string;
  email: string;
  phone: string;
  date: string;
  amount: number;
  serviceName: string;
  influencerName?: string;
  commission?: number;
  paymentMethod: 'card' | 'upi' | 'bank_transfer' | 'debit-card' | 'credit-card' | 'netbanking';
  transactionId: string;
}

export const generateInvoicePDF = async (invoiceData: InvoiceData): Promise<boolean> => {
  try {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // ===== HEADER SECTION =====
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, 55, 'F');
    
    // Logo text - simple approach without SVG conversion issues
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(30, 80, 140);
    doc.text('IP', 15, 25);
    
    // IMPACTFUL PITCH branding on right
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 80, 140);
    doc.text('IMPACTFUL PITCH', 130, 15);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(50, 120, 200);
    doc.text('Bringing Impact to your Pitch', 130, 22);
    doc.setTextColor(0, 0, 0);
    
    // TAX INVOICE Title on left
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('TAX INVOICE', 15, 50);
    
    // Invoice details on left
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const invoiceNum = `INV-${invoiceData.orderId.substring(0, 8)}`;
    const issueDate = invoiceData.date || new Date().toLocaleDateString('en-IN');
    doc.text(`Invoice Number: ${invoiceNum}`, 15, 58);
    doc.text(`Date of Issue: ${issueDate}`, 15, 64);
    
    // ===== BILL TO SECTION =====
    let yPos = 75;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('BILL TO:', 15, yPos);
    
    yPos += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(invoiceData.customerName, 15, yPos);
    
    yPos += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(invoiceData.email, 15, yPos);
    
    yPos += 5;
    doc.text(invoiceData.phone, 15, yPos);
    
    yPos += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('GSTIN: 24AANM4052GIZJ', 15, yPos);
    
    // ===== ITEMS TABLE =====
    yPos += 12;
    
    // Table header with blue background
    doc.setFillColor(30, 80, 140);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    
    // Header row
    doc.rect(15, yPos - 3, 180, 7, 'F');
    doc.text('ITEM', 18, yPos + 2);
    doc.text('DESCRIPTION', 35, yPos + 2);
    doc.text('QUANTITY', 130, yPos + 2);
    doc.text('RATE', 160, yPos + 2);
    
    yPos += 10;
    
    // Table rows
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    
    // Row background
    doc.setFillColor(245, 245, 250);
    doc.rect(15, yPos - 4, 180, 8, 'F');
    
    const gst = Math.round(invoiceData.amount * 0.18);
    const totalAmount = invoiceData.amount + gst;
    
    doc.text('1.', 18, yPos);
    
    // Truncate service name if too long
    const serviceName = invoiceData.serviceName.length > 40 
      ? invoiceData.serviceName.substring(0, 40) + '...'
      : invoiceData.serviceName;
    doc.text(serviceName, 35, yPos);
    
    doc.text('1', 130, yPos);
    doc.text(`₹ ${invoiceData.amount.toLocaleString('en-IN')}`, 160, yPos);
    
    yPos += 12;
    
    // Table border
    doc.setLineWidth(0.5);
    doc.setDrawColor(0, 0, 0);
    doc.line(15, yPos, 195, yPos);
    
    // ===== NOTES & TOTALS SECTION =====
    yPos += 8;
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('NOTE :', 15, yPos);
    
    yPos += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('• As per the details shared over email.', 18, yPos);
    
    // Totals section on right
    const totalsSectionX = 140;
    const totalsSectionY = yPos - 11;
    
    // Sub Total box
    doc.setDrawColor(30, 80, 140);
    doc.setLineWidth(0.7);
    doc.rect(totalsSectionX, totalsSectionY, 55, 6);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    doc.text('Sub Total:', totalsSectionX + 2, totalsSectionY + 4);
    doc.text(`₹ ${invoiceData.amount.toLocaleString('en-IN')}`, totalsSectionX + 35, totalsSectionY + 4);
    
    // GST box
    doc.rect(totalsSectionX, totalsSectionY + 6, 55, 6);
    doc.text('18% GST:', totalsSectionX + 2, totalsSectionY + 10);
    doc.text(`₹ ${gst.toLocaleString('en-IN')}`, totalsSectionX + 35, totalsSectionY + 10);
    
    // Total box with blue background
    doc.setFillColor(30, 80, 140);
    doc.rect(totalsSectionX, totalsSectionY + 12, 55, 9, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`TOTAL: ₹ ${totalAmount.toLocaleString('en-IN')}`, totalsSectionX + 2, totalsSectionY + 18);
    doc.setTextColor(0, 0, 0);
    
    // ===== PAYMENT INFORMATION SECTION =====
    yPos += 25;
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('PAYMENT INFORMATION:', 15, yPos);
    
    yPos += 5;
    
    // Payment details box
    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.5);
    doc.rect(15, yPos, 110, 33);
    
    yPos += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Name: PITCHVERSE GLOBAL NETWORK PRIVATE LIMITED', 18, yPos);
    
    yPos += 6;
    doc.text('Account Number: 624505500885', 18, yPos);
    
    yPos += 6;
    doc.text('IFSC Code: ICIC0006245', 18, yPos);
    
    yPos += 6;
    doc.text('GSTIN: 24AANCP3158B1ZW', 18, yPos);
    
    yPos += 6;
    doc.text('SAC: 998313', 18, yPos);
    
    // QR Code section
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.5);
    doc.rect(130, yPos - 27, 60, 33);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Scan & Pay', 150, yPos - 22);
    
    // QR code placeholder box
    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.3);
    doc.rect(135, yPos - 19, 50, 18);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(100, 100, 100);
    doc.text('[QR Code]', 155, yPos - 5);
    
    // ===== FOOTER SECTION =====
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text('Thank you for your business!', 15, pageHeight - 10);
    
    // ===== WAVE DESIGN AT BOTTOM =====
    const waveBottom = pageHeight - 15;
    doc.setFillColor(50, 120, 200);
    
    // Create wave effect using multiple triangles/shapes
    // Wave 1 - Left side wave
    doc.setLineWidth(0);
    doc.circle(5, waveBottom + 5, 6, 'F');
    doc.circle(15, waveBottom - 2, 6, 'F');
    doc.circle(25, waveBottom + 5, 6, 'F');
    doc.circle(35, waveBottom - 2, 6, 'F');
    doc.circle(45, waveBottom + 5, 6, 'F');
    doc.circle(55, waveBottom - 2, 6, 'F');
    doc.circle(65, waveBottom + 5, 6, 'F');
    doc.circle(75, waveBottom - 2, 6, 'F');
    doc.circle(85, waveBottom + 5, 6, 'F');
    doc.circle(95, waveBottom - 2, 6, 'F');
    doc.circle(105, waveBottom + 5, 6, 'F');
    doc.circle(115, waveBottom - 2, 6, 'F');
    doc.circle(125, waveBottom + 5, 6, 'F');
    doc.circle(135, waveBottom - 2, 6, 'F');
    doc.circle(145, waveBottom + 5, 6, 'F');
    doc.circle(155, waveBottom - 2, 6, 'F');
    doc.circle(165, waveBottom + 5, 6, 'F');
    doc.circle(175, waveBottom - 2, 6, 'F');
    doc.circle(185, waveBottom + 5, 6, 'F');
    doc.circle(195, waveBottom - 2, 6, 'F');
    doc.circle(205, waveBottom + 5, 6, 'F');
    
    // Base blue rectangle for bottom
    doc.setFillColor(50, 120, 200);
    doc.rect(0, waveBottom + 5, pageWidth, pageHeight, 'F');
    
    // Draw PDF - Generate filename
    const pdfName = `Invoice_INV-${invoiceData.orderId.substring(0, 8)}_${Date.now()}.pdf`;
    
    // Use BLOB method (same as CSV export) - More reliable & faster than dataURL
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = pdfName;
    document.body.appendChild(link);
    
    // Trigger download
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(pdfUrl);
    
    console.log(`✅ Invoice PDF generated: ${pdfName}`);
    toast.success('✅ Invoice PDF downloaded successfully!');
    return true;
  } catch (error) {
    console.error('Invoice generation error:', error);
    toast.error('❌ Failed to generate invoice PDF');
    return false;
  }
};
