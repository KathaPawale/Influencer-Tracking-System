# 📊 CSV REPORT SYSTEM - COMPLETE GUIDE

## Overview

The CSV Report system provides multiple ways to export business data from the Influencer Tracking System in **CSV and Excel formats** with professional styling, automatic formatting, and data validation.

---

## 🎯 **Key Features**

✅ **Multiple Export Formats**
- CSV (Comma-Separated Values)
- Excel (.xlsx) with advanced formatting

✅ **Professional Styling**
- Blue header row with white text
- Auto-sized columns based on content
- Proper alignment and formatting

✅ **Data Validation**
- Empty data handling
- Error handling per row
- Logging for debugging

✅ **Currency Formatting**
- Indian Rupee (₹) formatting
- Number localization (1,000 format)
- Automatic decimal handling

✅ **Multiple Report Types**
- Influencer Reports
- Sales & Revenue Reports
- Commission Ledger Reports
- Customer Reports
- Order Reports

---

## 📁 **File Location**

**Main Export File:** [src/lib/csvExport.ts](src/lib/csvExport.ts)

**Used In:**
- [src/pages/admin/Influencers.tsx](src/pages/admin/Influencers.tsx) - Influencer data export
- [src/pages/admin/Sales.tsx](src/pages/admin/Sales.tsx) - Sales data export
- [src/pages/admin/Commissions.tsx](src/pages/admin/Commissions.tsx) - Commission data export
- [src/pages/admin/Orders.tsx](src/pages/admin/Orders.tsx) - Order data export

---

## 🏗️ **Core Architecture**

```typescript
interface ExportColumn {
  header: string;        // Display name in excel (e.g., "Total Amount")
  dataKey: string;       // Property name in data object (e.g., "amount")
  formatter?: (value: any) => string | number;  // Optional custom formatter
}

generateCSVReport(
  data: any[],                      // Array of objects to export
  columns: ExportColumn[],           // Column definitions
  filename: string                   // Base filename (timestamp added)
) → void                            // Downloads CSV file

generateExcelReport(
  title: string,                    // Report title
  data: any[],                      // Array of objects to export
  columns: ExportColumn[],          // Column definitions
  filename: string                  // Base filename (timestamp added)
) → void                            // Downloads Excel file
```

---

## 📋 **Export Functions Available**

### **1. Influencer Exports**

#### `exportInfluencersCSV(influencers)`
Exports influencer list as CSV file.

**Columns:**
| Column | Source | Format |
|--------|--------|--------|
| Name | `name` | Text |
| Code | `code` | Text (e.g., KATHA) |
| Email | `email` | Email format |
| Phone | `phone` | Phone number |
| Discount % | `discount` | Percentage |
| Commission % | `commissionRate` | Percentage |
| Tier | `tier` | Text (GOLD, PLATINUM, etc) |

**Usage:**
```typescript
import { exportInfluencersCSV } from '@/lib/csvExport';

// In component
const handleExport = () => {
  exportInfluencersCSV(influencersList);
};
```

**Output File:** `influencers-report-1699123456789.csv`

---

#### `exportInfluencersExcel(influencers)`
Exports influencer list as Excel file with title sheet.

**Features:**
- Summary sheet with title and generation date
- Data sheet with formatted influencer data
- Auto-sized columns
- Blue header row styling

**Usage:**
```typescript
const handleExport = () => {
  exportInfluencersExcel(influencersList);
};
```

**Output File:** `influencers-report-1699123456789.xlsx`

---

### **2. Sales & Revenue Exports**

#### `exportSalesRevenueCSV(data)`
Exports individual sales orders with revenue details.

**Columns:**
| Column | Source | Format |
|--------|--------|--------|
| Invoice ID | `id` | Text |
| Customer | `customer` | Customer name |
| Email | `email` | Email |
| Service | `service` | Service name |
| Original Amount | `originalAmount` | ₹1,00,000 (formatted) |
| Discount | `discountAmount` | ₹10,000 (formatted) |
| Final Amount | `amount` | ₹90,000 (formatted) |
| Coupon Code | `couponCode` | Influencer code |
| Referrer | `referrer` | Influencer name |
| Influencer Earnings | `influencerEarnings` | ₹22,500 (formatted) |
| Date | `date` | DD/MM/YYYY |

**Example Data:**
```typescript
const salesData = [
  {
    id: "ORD-001",
    customer: "Raj Kumar",
    email: "raj@gmail.com",
    service: "Pitch Deck",
    originalAmount: 49999,
    discountAmount: 5000,
    amount: 44999,
    couponCode: "KATHA-PITCH",
    referrer: "Katha Pawale",
    influencerEarnings: 11249.75,
    date: "15/03/2024"
  }
];

exportSalesRevenueCSV(salesData);
```

---

#### `exportSalesRevenueExcel(data)`
Same as CSV but exports to Excel format with:
- Title sheet
- Summary information
- Professional formatting

---

### **3. Commission Exports**

#### `exportCommissionCSV(data)`
Exports commission ledger with detailed tier information.

**Columns:**
| Column | Source | Format |
|--------|--------|--------|
| ID | `id` | Commission ID |
| Influencer | `influencerName` | Influencer name |
| Customer | `customerName` | Customer name |
| Email | `customerEmail` | Customer email |
| Service | `serviceName` | Service purchased |
| Original Price | `originalPrice` | ₹ formatted |
| Discount Amount | `discountAmount` | ₹ formatted |
| Discount % | `discountPercent` | Percentage |
| Coupon Code | `couponCode` | Code used |
| Order Amount | `orderAmount` | ₹ formatted |
| Base Rate % | baseRate | 15%, 20%, 25%, etc |
| Bonus Rate % | bonusRate | 2%, 5%, 8%, 12% |
| Total Rate % | totalRate | Sum of base + bonus |
| Commission Amount | `commissionAmount` | ₹ formatted |
| Tier | `tier` | GOLD, PLATINUM, DIAMOND |
| Customer Count | `customerCount` | Total customers brought |
| Status | `status` | Pending, Paid, Approved |
| Date | `date` | DD/MM/YYYY |

**Example Data:**
```typescript
const commissionData = [
  {
    id: "COMM-1",
    influencerName: "Katha Pawale",
    customerName: "Raj Kumar",
    customerEmail: "raj@gmail.com",
    serviceName: "Pitch Deck",
    originalPrice: 49999,
    discountAmount: 5000,
    discountPercent: 10,
    couponCode: "KATHA-PITCH",
    orderAmount: 44999,
    baseRate: 20,
    bonusRate: 5,
    totalRate: 25,
    commissionAmount: 11249.75,
    tier: "GOLD",
    customerCount: 12,
    status: "Pending",
    date: "15/03/2024"
  }
];

exportCommissionCSV(commissionData);
```

---

### **4. Customer Exports**

#### `exportCustomersCSV(customers)`
Exports customer records with purchase history.

**Columns:**
| Column | Source |
|--------|--------|
| Customer ID | `id` |
| Name | `name` |
| Email | `email` |
| Phone | `phone` |
| Address | `address` |
| Total Purchases | `totalPurchases` |
| Total Spent | `totalSpent` |
| Last Purchase Date | `lastPurchaseDate` |
| Referred By | `referredBy` |

---

### **5. Order Exports**

#### `exportOrdersCSV(orders)`
Exports all orders with detailed information.

**Columns:**
| Column | Source |
|--------|--------|
| Order ID | `id` |
| Customer | `customerName` |
| Email | `customerEmail` |
| Service | `serviceName` |
| Amount | `amount` |
| Discount | `discountAmount` |
| Final Price | `finalPrice` |
| Status | `status` |
| Payment Date | `paymentDate` |
| Influencer | `influencerName` |

---

## 🎨 **Styling & Formatting**

### **CSV Formatting**
```typescript
// Header Row
- Background Color: Blue (#3B82F6)
- Text Color: White
- Font Weight: Bold
- Alignment: Center & Vertical Center

// Data Rows
- Currency: ₹ prefix + comma-separated (₹1,00,000)
- Numbers: Locale-formatted (1,000)
- Dates: DD/MM/YYYY
- Alignment: Left-aligned text, Center-aligned numbers

// Column Widths
- Auto-sized based on header length
- Minimum 15 characters wide
```

### **Excel Formatting**
```typescript
// Title Sheet
Row 1: Report Title (large font)
Row 2: "Generated: DD/MM/YYYY HH:MM:SS" (timestamp)
Row 3: Empty
Row 4+: Data with headers

// Data Sheet
- Headers: Blue background, white text, bold
- Auto-sized columns
- Proper number formatting
- Currency formatting for rupees
```

---

## 💡 **Custom Formatters**

You can add custom formatters to any column:

```typescript
const columns: ExportColumn[] = [
  {
    header: 'Total Amount',
    dataKey: 'amount',
    formatter: (val) => {
      if (val === 0) return '—';
      return `₹${val.toLocaleString('en-IN')}`;
    }
  },
  {
    header: 'Status',
    dataKey: 'status',
    formatter: (val) => {
      return val === 'completed' ? '✓ Completed' : '⧖ Pending';
    }
  }
];
```

---

## 📥 **File Naming Convention**

All exported files follow a consistent naming pattern:

```
{report-type}-{timestamp}.{format}

Examples:
- influencers-report-1699123456789.csv
- sales-orders-report-1699123456789.xlsx
- commission-ledger-1699123456789.csv
```

**Benefits:**
- ✅ File names are unique (prevents overwrites)
- ✅ Easy to sort by date (timestamp in name)
- ✅ Clear report type identification

---

## 🔧 **Error Handling**

The export system has built-in error handling:

```typescript
// Empty Data
✅ Creates file with headers only
✅ No error messages
✅ User can still download

// Invalid Rows
✅ Skips problematic rows
✅ Logs error details for debugging
✅ Continues with valid rows
✅ Shows warning in console

// Formatter Errors
✅ Catches formatter exceptions
✅ Falls back to raw value
✅ Logs error with row number
```

**Console Logging:**
```
📊 CSV Export Started - File: sales-orders-report
📊 Total rows to export: 45
📊 Columns: [Invoice ID, Customer, Email, ...]
📊 Raw data sample: [{...}, {...}]
📊 Transformed rows: 45
✅ Success!
```

---

## 📊 **Integration Points**

### **Admin - Influencers Page**

```typescript
// In Influencers.tsx
<Button onClick={() => exportInfluencersCSV(influencersList)}>
  <Download size={16} /> CSV
</Button>
<Button onClick={() => exportInfluencersExcel(influencersList)}>
  <Download size={16} /> Excel
</Button>
```

### **Admin - Sales Page**

```typescript
// In Sales.tsx
<Button onClick={() => exportSalesRevenueCSV(salesData)}>
  Export Sales (CSV)
</Button>
<Button onClick={() => exportSalesRevenueExcel(salesData)}>
  Export Sales (Excel)
</Button>
```

### **Admin - Commissions Page**

```typescript
// In Commissions.tsx
<Button onClick={() => exportCommissionCSV(commissionData)}>
  Export Commissions (CSV)
</Button>
```

---

## 🚀 **Performance Considerations**

| Data Size | Performance | Notes |
|-----------|-------------|-------|
| < 100 rows | < 100ms | Instant download |
| 100-500 rows | < 500ms | Very fast |
| 500-1000 rows | < 1s | Still fast |
| 1000+ rows | 1-3s | May need loading spinner |

**Optimization Tips:**
1. Filter data before export (don't export all-time data)
2. Use pagination for large datasets
3. Show loading indicator for exports > 500 rows
4. Consider async export for 1000+ rows

---

## 📱 **Browser Compatibility**

✅ **Supported:**
- Chrome/Chromium
- Firefox
- Safari
- Edge

✅ **Features:**
- BLOB download (most reliable)
- CSV format (universal compatibility)
- Excel format (.xlsx with XLS-X library)

---

## 🔐 **Data Security**

✅ **No Server Upload**
- Files generated in browser
- No sensitive data sent to server
- All processing client-side

✅ **User-Triggered**
- Only export when user clicks button
- No automatic data collection
- Full user control

✅ **Local Only**
- Files saved to user's Downloads folder
- No cloud storage
- User owns the data

---

## 📝 **Example: Complete Export Flow**

```typescript
import { exportSalesRevenueCSV } from '@/lib/csvExport';
import { Button } from '@/components/ui/button';

export function SalesPage() {
  const [sales, setSales] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Load sales data
    const data = orderService.getAllOrders();
    setSales(data);
  }, []);

  const handleExportCSV = () => {
    if (sales.length === 0) {
      toast.error('No data to export');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Transform data for export
      const exportData = sales.map(order => ({
        id: order.id,
        customer: order.customerName,
        email: order.customerEmail,
        service: order.serviceName,
        originalAmount: order.originalPrice,
        discountAmount: order.discountAmount,
        amount: order.finalPrice,
        couponCode: order.couponCode,
        referrer: order.influencerName,
        influencerEarnings: order.commissionAmount,
        date: new Date(order.createdAt).toLocaleDateString('en-IN')
      }));

      exportSalesRevenueCSV(exportData);
      toast.success('✅ Report downloaded successfully!');
    } catch (error) {
      toast.error('Failed to export report');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Button 
        onClick={handleExportCSV}
        disabled={isLoading}
      >
        {isLoading ? 'Exporting...' : 'Export as CSV'}
      </Button>
    </div>
  );
}
```

---

## 🎯 **Future Enhancements**

- [ ] Scheduled report generation
- [ ] Email report delivery
- [ ] Custom column selection
- [ ] Data filtering before export
- [ ] Multiple sheet exports
- [ ] Chart inclusion in Excel
- [ ] Database backup exports
- [ ] Encrypted exports
- [ ] Cloud storage integration
- [ ] Report templates

---

## 📦 **Dependencies**

```json
{
  "xlsx": "^0.18.5"  // Excel file generation
}
```

---

## ✅ **Testing Checklist**

- [ ] CSV export creates valid spreadsheet
- [ ] Excel export opens in Microsoft Excel
- [ ] Column widths are appropriate
- [ ] Header styling is applied
- [ ] Currency formatting shows rupees correctly
- [ ] Empty data creates headers-only file
- [ ] Large datasets (1000+ rows) export correctly
- [ ] Special characters (ñ, é, etc) display correctly
- [ ] File names are unique (no overwrites)
- [ ] Browser downloads file automatically

