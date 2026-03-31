# 🏗️ SYSTEM ARCHITECTURE - INFLUENCER TRACKING SYSTEM

## 📊 Overview

The Influencer Tracking System is a **full-stack web application** for managing affiliate commissions, influencer promotions, and e-commerce sales tracking. It uses modern technologies for scalability and real-time updates.

---

## 🔧 **Technology Stack**

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 + TypeScript | Interactive UI |
| **Build Tool** | Vite | Fast development & production builds |
| **Routing** | React Router v6 | Client-side navigation |
| **Styling** | Tailwind CSS | Utility-first CSS framework |
| **UI Components** | shadcn/ui + Radix UI | Accessible, pre-built components |
| **Animations** | Framer Motion | Smooth animations & transitions |
| **Icons** | Lucide React | SVG icon library |
| **Data Fetching** | TanStack Query (React Query) | Server state management, caching |
| **Backend** | Supabase | PostgreSQL, Auth, Real-time |
| **Database** | PostgreSQL | Relational database (via Supabase) |
| **Auth** | Supabase Auth | JWT-based authentication |
| **Forms** | React Hook Form + Zod | Form handling & validation |
| **State Management** | localStorage + custom stores | Client-side persistence |
| **Charts** | Recharts | Data visualization |
| **Export** | XLSX, jsPDF | Spreadsheet & PDF generation |

---

## 🏛️ **System Architecture Layers**

```
┌─────────────────────────────────────────────────────────────────┐
│                     PRESENTATION LAYER (UI)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React Components (TSX)                                  │  │
│  │  - Pages (Home, Services, Checkout, Admin Dashboard)    │  │
│  │  - Components (Header, Cards, Modal, Table)             │  │
│  │  - Hooks (useAnalyticsData, useCommissionData, etc)     │  │
│  └──────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│              APPLICATION LOGIC LAYER (Services)                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  API Service Classes (/src/api/)                         │  │
│  │  - userService.ts                                        │  │
│  │  - orderService.ts                                       │  │
│  │  - commissionService.ts                                  │  │
│  │  - influencerService.ts                                  │  │
│  │  - paymentService.ts                                     │  │
│  │  - analyticsService.ts                                   │  │
│  │  - articleService.ts                                     │  │
│  │                                                          │  │
│  │  Business Logic (/src/lib/)                             │  │
│  │  - commissionCalculator.ts                              │  │
│  │  - influencerServiceRelationship.ts                      │  │
│  │  - adminStore.ts & other stores                         │  │
│  └──────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│           DATA PERSISTENCE LAYER (Storage & Backend)             │
│  ┌───────────────────────────┬─────────────────────────────┐   │
│  │  Client-Side Storage      │  Backend Services           │   │
│  │  - localStorage           │  - Supabase Auth            │   │
│  │  - Session Storage        │  - PostgreSQL DB            │   │
│  │  - IndexedDB (future)     │  - Edge Functions           │   │
│  │                           │  - Real-time Subscriptions  │   │
│  └───────────────────────────┴─────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│                 EXTERNAL INTEGRATIONS                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Payment Gateways (Razorpay, PayU)                       │  │
│  │  Email Services (SendGrid, AWS SES)                      │  │
│  │  Analytics (Google Analytics)                            │  │
│  │  AI Services (Startup News API)                          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 **Project File Structure**

```
src/
├── api/                          # API Service Classes
│   ├── userService.ts            # User authentication & management
│   ├── orderService.ts           # Order creation & tracking
│   ├── commissionService.ts      # Commission calculations
│   ├── influencerService.ts      # Influencer CRUD operations
│   ├── paymentService.ts         # Payment processing
│   ├── analyticsService.ts       # Analytics aggregation
│   ├── articleService.ts         # Article management
│   └── articleImportService.ts   # External article imports
│
├── components/                   # Reusable React Components
│   ├── admin/                    # Admin-specific components
│   │   ├── AdminAccess.tsx
│   │   ├── Analytics.tsx
│   │   ├── Orders.tsx
│   │   ├── Commissions.tsx
│   │   ├── Influencers.tsx
│   │   ├── Services.tsx
│   │   ├── Coupons.tsx
│   │   ├── Customers.tsx
│   │   ├── Articles.tsx
│   │   ├── Leads.tsx
│   │   ├── Reports.tsx
│   │   ├── Settings.tsx
│   │   ├── Support.tsx
│   │   └── Sales.tsx
│   │
│   ├── ui/                       # shadcn/ui Components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── table.tsx
│   │   ├── form.tsx
│   │   └── ... (other UI components)
│   │
│   ├── Header.tsx                # Navigation header
│   ├── Footer.tsx                # Footer section
│   ├── PaymentModal.tsx          # Checkout modal
│   ├── InfluencerCommissionDashboard.tsx
│   ├── InfluencerServiceManager.tsx
│   ├── TierChartComponent.tsx
│   ├── ServiceCard.tsx
│   ├── LiveStatsBanner.tsx
│   └── ... (other marketing components)
│
├── hooks/                        # Custom React Hooks
│   ├── useAnalyticsData.ts
│   ├── useCommissionData.ts
│   ├── useInfluencerData.ts
│   └── ... (other hooks)
│
├── lib/                          # Business Logic & Utilities
│   ├── commissionService.ts      # Commission calculations
│   ├── commissionCalculator.ts   # Tier-based calculations
│   ├── influencerServiceRelationship.ts
│   ├── adminStore.ts             # Admin state management
│   └── ... (other utilities)
│
├── pages/                        # Page Components
│   ├── Index.tsx                 # Home page
│   ├── About.tsx
│   ├── Services.tsx
│   ├── Portfolio.tsx
│   ├── Contact.tsx
│   ├── Checkout.tsx              # Purchase flow
│   ├── PaymentSuccess.tsx
│   ├── Dashboard.tsx
│   ├── Login.tsx
│   ├── Media.tsx
│   ├── NotFound.tsx
│   └── admin/                    # Admin pages
│       ├── AdminAccess.tsx
│       ├── Dashboard.tsx
│       ├── Analytics.tsx
│       └── ... (other admin pages)
│
├── integrations/                 # External Service Integrations
│   └── supabase/
│       ├── client.ts             # Supabase client setup
│       └── types.ts              # TypeScript types
│
├── assets/                       # Static Assets
│   ├── illustrations/
│   └── images/
│
├── App.tsx                       # Main App component
├── main.tsx                      # React entry point
├── index.css                     # Global styles
└── vite-env.d.ts                # Vite environment types
```

---

## 🔄 **Data Flow Architecture**

```
┌─────────────────┐
│  Customer       │
│  (Browser)      │
└────────┬────────┘
         │
         │ 1. Browse Services
         ↓
┌─────────────────────────────────────┐
│  PRESENTATION LAYER                 │
│  ┌──────────────────────────────┐  │
│  │ React Components             │  │
│  │ - ServiceCard                │  │
│  │ - PaymentModal               │  │
│  │ - Checkout                   │  │
│  └──────────────────────────────┘  │
└────────┬────────────────────────────┘
         │
         │ 2. Select Service + Coupon
         ↓
┌─────────────────────────────────────┐
│  APPLICATION LOGIC LAYER            │
│  ┌──────────────────────────────┐  │
│  │ Service Functions            │  │
│  │ - validateCoupon()           │  │
│  │ - calculateCommission()      │  │
│  │ - createOrder()              │  │
│  └──────────────────────────────┘  │
└────────┬────────────────────────────┘
         │
         │ 3. Process Payment
         ↓
┌─────────────────────────────────────┐
│ PAYMENT GATEWAY (Razorpay)          │
│ - Secure payment processing         │
│ - Transaction ID generation         │
│ - Payment webhook callback          │
└────────┬────────────────────────────┘
         │
         │ 4. Store Data
         ↓
┌─────────────────────────────────────┐
│  DATA PERSISTENCE LAYER             │
│  ┌──────────────────────────────┐  │
│  │ localStorage (Current)       │  │
│  │ - Orders                     │  │
│  │ - Commissions                │  │
│  │ - Influencers                │  │
│  │ - Services                   │  │
│  │                              │  │
│  │ Supabase DB (Future)         │  │
│  │ - PostgreSQL Tables          │  │
│  │ - User Accounts              │  │
│  │ - Real-time Subscriptions    │  │
│  └──────────────────────────────┘  │
└────────┬────────────────────────────┘
         │
         │ 5. Update Dashboards
         ↓
┌─────────────────────────────────────┐
│  ADMIN & INFLUENCER DASHBOARDS      │
│  - Analytics updated in real-time   │
│  - Commission ledger updated        │
│  - Sales list refreshed             │
└─────────────────────────────────────┘
```

---

## 🗄️ **Database Schema (Future - Supabase)**

```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  phone VARCHAR,
  full_name VARCHAR,
  address TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Influencers Table
CREATE TABLE influencers (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name VARCHAR NOT NULL,
  email VARCHAR UNIQUE,
  code VARCHAR UNIQUE,
  commission_rate DECIMAL,
  tier VARCHAR,
  total_referrals INT DEFAULT 0,
  total_earnings DECIMAL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Services Table
CREATE TABLE services (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT,
  price DECIMAL NOT NULL,
  category VARCHAR,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP
);

-- Orders Table
CREATE TABLE orders (
  id VARCHAR PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  service_id VARCHAR REFERENCES services(id),
  influencer_id INT REFERENCES influencers(id),
  original_price DECIMAL,
  discount_amount DECIMAL,
  final_price DECIMAL NOT NULL,
  status VARCHAR,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Commissions Table
CREATE TABLE commissions (
  id VARCHAR PRIMARY KEY,
  order_id VARCHAR REFERENCES orders(id),
  influencer_id INT REFERENCES influencers(id),
  base_rate DECIMAL,
  bonus_rate DECIMAL,
  final_rate DECIMAL,
  commission_amount DECIMAL,
  status VARCHAR,
  tier VARCHAR,
  created_at TIMESTAMP
);

-- Coupons Table
CREATE TABLE coupons (
  id VARCHAR PRIMARY KEY,
  code VARCHAR UNIQUE NOT NULL,
  influencer_id INT REFERENCES influencers(id),
  discount_percent DECIMAL,
  applicable_services TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP
);

-- Payments Table
CREATE TABLE payments (
  id VARCHAR PRIMARY KEY,
  order_id VARCHAR REFERENCES orders(id),
  amount DECIMAL,
  currency VARCHAR,
  status VARCHAR,
  gateway_transaction_id VARCHAR,
  gateway_order_id VARCHAR,
  created_at TIMESTAMP
);

-- Analytics Events Table
CREATE TABLE analytics_events (
  id VARCHAR PRIMARY KEY,
  event_type VARCHAR,
  user_id UUID,
  influencer_id INT,
  service_id VARCHAR,
  data JSONB,
  created_at TIMESTAMP
);
```

---

## 🔌 **API Service Layer**

### **orderService.ts**
```typescript
const orderService = {
  createOrder(orderData) → Promise<Order>
  getAllOrders() → Order[]
  getOrdersByInfluencer(id) → Order[]
  updateOrderStatus(id, status) → void
  deleteOrder(id) → void
  getReferrerByCode(code) → string (influencer ID)
};
```

### **commissionService.ts**
```typescript
const commissionService = {
  recordCommission(data) → void
  getAllCommissions() → Commission[]
  getCommissionsByInfluencer(id) → Commission[]
  updateCommissionStatus(id, status) → void
  getCommissionTier(referralCount) → Tier
  calculateCommissionAmount(amount, tier) → number
};
```

### **influencerService.ts**
```typescript
const influencerService = {
  getInfluencers() → Influencer[]
  getInfluencerById(id) → Influencer
  createInfluencer(data) → Influencer
  updateInfluencer(id, data) → Influencer
  deleteInfluencer(id) → void
  incrementReferrals(id) → void
  updateTier(id) → void
};
```

### **analyticsService.ts**
```typescript
const analyticsService = {
  getTotalRevenue() → number
  getTotalOrders() → number
  getTotalCustomers() → number
  getTopServices() → Service[]
  getSalesTrend(days) → SalesTrendData[]
  getReferralPerformance() → ReferralData[]
};
```

### **paymentService.ts**
```typescript
const paymentService = {
  initiatePayment(orderData) → PaymentGatewayResponse
  verifyPayment(transactionId) → boolean
  handleWebhook(webhookData) → void
  refundPayment(orderId) → void
};
```

---

## 🎯 **Component Hierarchy**

```
App.tsx
├── Layout (Header + Footer)
│   ├── Header
│   │   └── NavLinks
│   └── Footer
│
├── Public Routes
│   ├── Index (Home Page)
│   │   ├── Hero Section
│   │   ├── Services Showcase
│   │   ├── Live Stats Banner
│   │   ├── CaseStudies
│   │   ├── FAQSection
│   │   └── Newsletter
│   │
│   ├── Services Page
│   │   └── ServiceCard (repeating)
│   │       └── PaymentModal
│   │           ├── Checkout Form
│   │           └── Payment Processing
│   │
│   ├── Portfolio Page
│   │   └── PortfolioGrid
│   │
│   └── Contact Page
│       └── ContactForm
│
├── Admin Routes (Protected)
│   └── AdminAccessCheck
│       └── AdminLayout
│           ├── Sidebar
│           └── AdminDashboard
│               ├── Dashboard (metrics & overview)
│               ├── Analytics (charts & reports)
│               ├── Orders (table & management)
│               ├── Commissions (ledger)
│               ├── Influencers (CRUD)
│               ├── Services (configuration)
│               ├── Coupons (management)
│               ├── Customers (records)
│               ├── Articles (content)
│               ├── Leads (tracking)
│               ├── Reports (export)
│               ├── Settings (config)
│               └── Support (tickets)
│
└── Influencer Routes (Protected)
    └── InfluencerDashboard
        ├── CommissionOverview
        ├── TierProgress
        ├── RecentOrders
        └── EarningsChart
```

---

## 🔐 **Authentication & Authorization Flow**

```
┌──────────────────┐
│  User Visits     │
│  Admin Page      │
└────────┬─────────┘
         │
         ↓
┌──────────────────────────────────┐
│  Check localStorage for admin    │
│  access_token?                   │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │          │
   NO         YES
    │          │
    ↓          ↓
┌───────┐  ┌──────────────────┐
│Redirect  │  Verify Token    │
│to Login  │  Validity        │
└───────┘  └────┬─────────────┘
              │
          ┌───┴───┐
          │       │
        VALID   EXPIRED
          │       │
          ↓       ↓
       ┌──┐  ┌─────────┐
       │✓ │  │Redirect │
       │  │  │to Login │
       └──┘  └─────────┘
         │
         ↓
┌──────────────────────────┐
│  Grant Access            │
│  Load Admin Dashboard    │
└──────────────────────────┘
```

---

## 🔄 **State Management Strategy**

### **Client-Side State**
- **localStorage** - Persistent data (orders, commissions, influencers)
- **React Hooks** - Component-level state (UI state, form data)
- **Custom Stores** - adminStore, userStore, etc.

### **Server-Side State (Future)**
- **Supabase** - Source of truth for all data
- **Real-time Subscriptions** - Live updates when data changes

### **Data Synchronization**
- **Events** - Custom events trigger dashboard updates
- **Polling** - Fallback to periodic fetches
- **WebSockets** - Real-time sync via Supabase subscriptions

---

## 📊 **Real-Time Data Flow**

```
Payment Gateway Webhook
        │
        ↓
PaymentModal.tsx (onPaymentSuccess)
        │
        ├─ Create Order in localStorage
        ├─ Record Commission in localStorage
        ├─ Update Influencer Stats
        │
        ├─ Dispatch paymentProcessed Event
        ├─ Dispatch commissionUpdated Event
        └─ Update localStorage
                │
                ├─ Triggering listeners in:
                │   ├─ Analytics.tsx
                │   ├─ Dashboard.tsx
                │   ├─ Sales.tsx
                │   ├─ Commissions.tsx
                │   └─ InfluencerDashboard.tsx
                │
                ↓
        All dashboards update INSTANTLY
        (No manual refresh needed)
```

---

## 🚀 **Deployment Architecture**

```
          ┌─────────────────┐
          │  Code Repository│
          │    (GitHub)     │
          └────────┬────────┘
                   │
                   ↓
      ┌────────────────────────┐
      │ Deployment Pipeline    │
      │ (GitHub Actions)       │
      └────────┬───────────────┘
               │
        ┌──────┴──────┐
        │             │
        ↓             ↓
    ┌────────┐   ┌──────────┐
    │ Vercel │   │ Netlify  │
    │ Deploy │   │  Deploy  │
    └────────┘   └──────────┘
        │             │
        ↓             ↓
    ┌───────────────────────┐
    │  Live Application     │
    │  https://domain.com   │
    └───────────────────────┘
```

---

## 🔒 **Security Measures**

1. **Authentication**
   - JWT tokens via Supabase Auth
   - Secure password hashing

2. **Authorization**
   - Role-based access control (Admin vs Influencer)
   - Protected routes with login checks

3. **Data Security**
   - localStorage encryption (future)
   - HTTPS only connections
   - SQL injection prevention via parameterized queries

4. **Fraud Prevention**
   - Email deduplication
   - Phone deduplication
   - Self-referral blocking
   - Transaction validation

---

## 📈 **Scalability Considerations**

### **Current (Phase 1)**
- Client-side storage (localStorage)
- Single-user at a time (local testing)
- Demo data

### **Growth (Phase 2)**
- PostgreSQL database
- Multiple concurrent users
- API rate limiting
- Caching strategies

### **Enterprise (Phase 3)**
- Database sharding
- CDN for static assets
- Load balancing
- Multi-region deployment
- Auto-scaling infrastructure

---

## ✅ **System Health Checklist**

- [ ] All API services returning data correctly
- [ ] Real-time updates triggering on payment
- [ ] Commission calculations accurate
- [ ] Admin login working
- [ ] Analytics dashboard showing real data
- [ ] Export functionality working
- [ ] Payment gateway integrated
- [ ] Email notifications sending
- [ ] Error logging enabled
- [ ] Performance monitoring active

