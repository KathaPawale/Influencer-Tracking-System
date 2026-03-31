# Max Referral Notification System - Implementation Examples

## Quick Start (5-Minute Setup)

### 1. Add Notification Banner to App

In your main `App.tsx`:

```typescript
import { MaxReferralNotificationBanner } from '@/components/MaxReferralNotifications';

export function App() {
  return (
    <div className="app">
      {/* Display real-time notifications */}
      <MaxReferralNotificationBanner 
        position="top"
        autoHideDuration={8000}
      />
      
      {/* Your other components */}
      <Router />
    </div>
  );
}
```

### 2. Add Admin Settings Page

In your admin dashboard:

```typescript
import { MaxReferralSettingsAdmin } from '@/components/MaxReferralSettingsAdmin';

export function AdminSettings() {
  return (
    <div className="space-y-8">
      <h1>Admin Settings</h1>
      
      {/* Configure referral limits */}
      <section className="bg-white p-6 rounded-lg">
        <MaxReferralSettingsAdmin />
      </section>
    </div>
  );
}
```

### 3. Add Alert Center Dashboard

```typescript
import { MaxReferralAlertCenter } from '@/components/MaxReferralNotifications';

export function AlertsDashboard() {
  return (
    <div className="bg-white p-6 rounded-lg">
      {/* View all alerts in one place */}
      <MaxReferralAlertCenter limit={50} />
    </div>
  );
}
```

## Complete Flow Example

### Scenario: Admin sets up service limits and monitors alerts

#### Step 1: Admin configures service limits

```typescript
// In Admin Panel
import { MaxReferralSettingsAdmin } from '@/components/MaxReferralSettingsAdmin';
import { MaxReferralDashboard } from '@/components/MaxReferralSettingsAdmin';

export function ServiceManagementPage() {
  return (
    <div className="space-y-8">
      <section>
        <h2>Service Referral Limits</h2>
        <MaxReferralSettingsAdmin />
      </section>

      <section className="bg-gray-100 p-6 rounded-lg">
        <h2>Referral Status</h2>
        <MaxReferralDashboard />
      </section>
    </div>
  );
}
```

Admin sets:
- Pitch Deck: Max 50 referrals
- Financial Model: Max 30 referrals
- Consulting: Max 20 referrals

#### Step 2: Customer/Influencer creates orders

```typescript
// When order is created through influencer link
import { createOrder } from '@/lib/ordersStore';

const handleCheckout = async (orderData) => {
  const order = createOrder({
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    serviceId: 'pitch-deck-standard',
    influencerId: '1', // From referral link
    // ... other data
  });
  
  // System automatically checks max referral here!
  // If max reached: notification created and displayed
};
```

#### Step 3: Max referral notification triggers

```typescript
// Automatically happens when max is reached:

// 1. Order created
const order = createOrder(orderData);

// 2. maxReferralCheckerService checks if max reached
// - Gets referral count: 50
// - Checks max limit: 50
// - Match! Max reached.

// 3. Alert created
maxReferralNotificationStore.createAlert({
  influencerId: 1,
  influencerName: 'Katha Pawale',
  serviceId: 'pitch-deck-standard',
  serviceName: 'Pitch Deck Creation',
  maxReferrals: 50,
  currentReferrals: 50,
});

// 4. Event dispatched
window.dispatchEvent(new CustomEvent('maxReferralAlertTriggered', {
  detail: alert
}));

// 5. Notification banner shows
// "Max Referral Reached! Katha Pawale has reached the maximum 
//  referrals (50/50) for Pitch Deck Creation"
```

#### Step 4: Admin views alerts

```typescript
import { MaxReferralAlertCenter, useMaxReferralAlerts } from '@/components/MaxReferralNotifications';

export function AlertsPage() {
  const { alerts, unreadCount } = useMaxReferralAlerts();

  return (
    <div>
      <h1>Max Referral Alerts ({unreadCount} unread)</h1>
      <MaxReferralAlertCenter limit={100} />
    </div>
  );
}
```

Admin sees:
- Alert timestamp
- Influencer name
- Service name
- Current/Max referrals
- Action buttons: Mark Read, Acknowledge, Archive

## Advanced Examples

### Example 1: Email Notification on Max Referral

```typescript
// In maxReferralNotificationStore.ts, in createAlert():

// After creating alert
if (!existingAlert) {
  alerts.push(alert);
  saveToStorage();

  // ADD: Send email notification
  try {
    await fetch('/api/notify/max-referral', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        influencerEmail: influencer.email,
        influencerName: alert.influencerName,
        serviceName: alert.serviceName,
        maxReferrals: alert.maxReferrals,
      }),
    });
  } catch (error) {
    console.error('Failed to send email notification:', error);
  }
}
```

### Example 2: Custom Alert Component

```typescript
import { useMaxReferralAlerts } from '@/components/MaxReferralNotifications';

export function CustomAlertWidget() {
  const { alerts, unreadCount, acknowledge } = useMaxReferralAlerts();

  return (
    <div className="bg-red-50 p-4 rounded-lg border-2 border-red-500">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-red-900">⚠️ {unreadCount} Active Alerts</h3>
          <p className="text-red-700 text-sm">Influencers at max referral capacity</p>
        </div>
        <button className="bg-red-600 text-white px-4 py-2 rounded">
          View All ({alerts.length})
        </button>
      </div>
      
      {unreadCount > 0 && (
        <ul className="mt-3 space-y-2">
          {alerts.slice(0, 3).map(alert => (
            <li key={alert.id} className="text-sm text-red-800 flex justify-between">
              <span>{alert.influencerName} - {alert.serviceName}</span>
              <button
                onClick={() => acknowledge(alert.id)}
                className="text-red-600 underline"
              >
                Acknowledge
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### Example 3: Dashboard Widget with Status

```typescript
export function InfluencerReferralStatus({ influencerId }: { influencerId: number }) {
  const [status, setStatus] = useState<any[]>([]);

  useEffect(() => {
    const { maxReferralCheckerService } = require('@/lib/maxReferralCheckerService');
    const referralStatus = maxReferralCheckerService.getInfluencerReferralStatus(
      influencerId
    );
    setStatus(referralStatus);
  }, [influencerId]);

  return (
    <div className="space-y-4">
      <h3 className="font-bold">Referral Status</h3>
      {status.map(service => {
        const percentUsed = service.percentageUsed;
        const isWarning = percentUsed >= 80;
        const isMaxed = service.status === 'at_max' || service.status === 'exceeded';

        return (
          <div key={service.serviceId} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium">{service.serviceName}</span>
              <span className={`font-bold ${isMaxed ? 'text-red-600' : isWarning ? 'text-orange-600' : 'text-green-600'}`}>
                {service.current}/{service.max}
              </span>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all ${
                  isMaxed ? 'bg-red-600' : isWarning ? 'bg-orange-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(percentUsed, 100)}%` }}
              />
            </div>

            {isMaxed && (
              <p className="text-sm text-red-600 font-semibold">
                ✗ Max referrals reached - cannot accept more customers
              </p>
            )}
            {isWarning && !isMaxed && (
              <p className="text-sm text-orange-600">
                ⚠️ Approaching limit ({percentUsed.toFixed(0)}% used)
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
```

### Example 4: API Endpoint to Get Alerts

```typescript
// pages/api/alerts/referral-max.ts
export default async function handler(req, res) {
  const { influencerId, serviceId } = req.query;

  const { maxReferralNotificationStore } = require('@/lib/maxReferralNotificationStore');

  let alerts = maxReferralNotificationStore.getActiveAlerts();

  if (influencerId) {
    alerts = alerts.filter(a => a.influencerId === parseInt(influencerId));
  }

  if (serviceId) {
    alerts = alerts.filter(a => a.serviceId === serviceId);
  }

  res.json({
    success: true,
    alerts,
    count: alerts.length,
    unreadCount: alerts.filter(a => !a.isRead).length,
  });
}
```

### Example 5: Batch Command to Update Limits

```typescript
import { services } from '@/lib/services';

// Update multiple service limits at once
export function updateServiceLimits(updates: Array<{ serviceId: string; maxReferrals: number }>) {
  updates.forEach(update => {
    const service = services.find(s => s.id === update.serviceId);
    if (service) {
      service.maxReferrals = update.maxReferrals;
    }
  });

  // Dispatch event to notify system
  window.dispatchEvent(new CustomEvent('serviceLimitsUpdated', { detail: updates }));

  console.log(`✅ Updated ${updates.length} service limits`);
}

// Usage
updateServiceLimits([
  { serviceId: 'pitch-deck-standard', maxReferrals: 100 },
  { serviceId: 'financial-model', maxReferrals: 50 },
  { serviceId: 'consulting', maxReferrals: 20 },
]);
```

### Example 6: Export Alerts Report

```typescript
export function exportAlertsReport() {
  const { maxReferralNotificationStore } = require('@/lib/maxReferralNotificationStore');
  const alerts = maxReferralNotificationStore.getAllAlerts();

  const csv = [
    ['Alert ID', 'Influencer', 'Service', 'Max Reached', 'Current', 'Date', 'Status'],
    ...alerts.map(a => [
      a.id,
      a.influencerName,
      a.serviceName,
      a.maxReferrals,
      a.currentReferrals,
      new Date(a.timestamp).toLocaleDateString(),
      a.status,
    ]),
  ]
    .map(row => row.join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `referral-alerts-${Date.now()}.csv`;
  a.click();
}
```

## Testing Checklist

- [ ] Set max referrals for at least 3 services
- [ ] Create orders until max is reached
- [ ] Verify notification appears
- [ ] Mark notification as read
- [ ] Acknowledge notification
- [ ] Archive notification
- [ ] Check alert center displays all alerts
- [ ] Verify old alerts are cleaned up
- [ ] Test with multiple influencers
- [ ] Test with multiple services
- [ ] Check localStorage persistence (reload page)
- [ ] Test notifications across browser tabs
- [ ] Verify email/SMS hooks (if implemented)

## Debugging

```typescript
// In browser console:

// View all alerts
window.localStorage.getItem('pitch_powerhouse_max_referral_alerts')

// Clear notifications
window.localStorage.removeItem('pitch_powerhouse_max_referral_alerts')

// Manually create test alert
const { maxReferralNotificationStore } = require('@/lib/maxReferralNotificationStore');
maxReferralNotificationStore.createAlert({
  influencerId: 1,
  influencerName: 'Test',
  serviceId: 'test',
  serviceName: 'Test Service',
  maxReferrals: 50,
  currentReferrals: 50,
});

// View referral status for influencer
const { maxReferralCheckerService } = require('@/lib/maxReferralCheckerService');
maxReferralCheckerService.getInfluencerReferralStatus(1)

// Get approaching max summary
maxReferralCheckerService.getApproachingMaxSummary()
```

This provides everything needed to implement and test the max referral notification system!
