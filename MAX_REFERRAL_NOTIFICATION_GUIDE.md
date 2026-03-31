# Max Referral Notification System - Complete Guide

## Overview

The **Max Referral Notification System** automatically triggers alerts when influencers reach the maximum referral threshold for a specific service. This ensures the system can enforce service-level referral limits and notify relevant parties when limits are reached.

## System Architecture

### Components

1. **maxReferralNotificationStore.ts** - Manages notification alerts and storage
2. **maxReferralCheckerService.ts** - Monitors and checks referral thresholds
3. **MaxReferralNotifications.tsx** - UI components for displaying notifications
4. **MaxReferralSettingsAdmin.tsx** - Admin panel for configuring thresholds
5. **ordersStore.ts** - Integration point for order creation

### Data Flow

```
User Creates Order
     ↓
Order Stored in ordersStore
     ↓
maxReferralCheckerService checks if max threshold reached
     ↓
If max reached: Create Alert in maxReferralNotificationStore
     ↓
Emit CustomEvent 'maxReferralAlertTriggered'
     ↓
MaxReferralNotificationBanner displays notification
     ↓
Admin/Influencer views and acknowledges alert
```

## Features

### 1. Automatic Max Referral Detection
- System automatically checks after each order is created
- Tracks referrals per influencer per service
- Detects when max threshold is reached or exceeded

### 2. Real-Time Notifications
- Toast notifications appear instantly when max is reached
- Notifications persist until dismissed
- Support for auto-hide after configurable duration

### 3. Alert Management
- Alerts can be marked as read
- Alerts can be acknowledged (handled)
- Alerts can be archived (removed from active view)
- Alerts can be permanently deleted
- Old alerts auto-cleanup after 30 days

### 4. Admin Configuration
- Admin can set min/max referral limits per service
- Easy-to-use admin interface
- Settings persist in localStorage
- Can be connected to backend API

### 5. Dashboard & Reporting
- View all alerts in one place
- See influencer referral status summary
- Track approaching max thresholds
- Filter by influencer or service

## How to Use

### Step 1: Set Min/Max Referrals for Services

#### Admin Configuration
1. Navigate to Admin Panel → Services → Referral Settings
2. Use the `MaxReferralSettingsAdmin` component to set thresholds:

```typescript
import { MaxReferralSettingsAdmin } from '@/components/MaxReferralSettingsAdmin';

// In admin page
<MaxReferralSettingsAdmin />
```

3. For each service, set:
   - **Min Referrals**: Minimum customers needed to unlock tier benefits
   - **Max Referrals**: Maximum customers influencer can bring for this service

#### Example Configuration
- **Pitch Deck Service**: Min 5, Max 50 referrals
- **Financial Model**: Min 3, Max 30 referrals
- **Premium Bundle**: Min 10, Max 100 referrals

### Step 2: Enable Notification Displays

Add notification components to your layouts:

```typescript
import { MaxReferralNotificationBanner } from '@/components/MaxReferralNotifications';

// In main App layout
<MaxReferralNotificationBanner 
  position="top"
  autoHideDuration={8000}
  onlyShowUnread={true}
/>
```

### Step 3: View Alerts Dashboard

```typescript
import { MaxReferralAlertCenter } from '@/components/MaxReferralNotifications';

// In admin dashboard
<MaxReferralAlertCenter 
  displayArchived={false}
  limit={20}
/>
```

## API Reference

### maxReferralNotificationStore

```typescript
// Create a new alert
maxReferralNotificationStore.createAlert({
  influencerId: 1,
  influencerName: 'John Doe',
  serviceId: 'pitch-deck-premium',
  serviceName: 'Premium Pitch Deck',
  maxReferrals: 50,
  currentReferrals: 50,
});

// Get active alerts
const alerts = maxReferralNotificationStore.getActiveAlerts();

// Get unread alerts
const unread = maxReferralNotificationStore.getUnreadAlerts();

// Get influencer's alerts
const influencerAlerts = maxReferralNotificationStore.getInfluencerAlerts(1);

// Get service's alerts
const serviceAlerts = maxReferralNotificationStore.getServiceAlerts('pitch-deck-premium');

// Mark alert as read
maxReferralNotificationStore.markAsRead(alertId);

// Mark all as read
maxReferralNotificationStore.markAllAsRead();

// Acknowledge alert
maxReferralNotificationStore.acknowledgeAlert(alertId);

// Archive alert
maxReferralNotificationStore.archiveAlert(alertId);

// Delete alert
maxReferralNotificationStore.deleteAlert(alertId);

// Get all alerts
const all = maxReferralNotificationStore.getAllAlerts();

// Clear old alerts (30+ days)
maxReferralNotificationStore.clearOldAlerts(30);

// Reset all alerts
maxReferralNotificationStore.resetAlerts();
```

### maxReferralCheckerService

```typescript
// Check if max threshold reached
const hasReachedMax = maxReferralCheckerService.checkMaxReferralThreshold(
  influencerId,
  serviceId
);

// Get referral count for service
const count = maxReferralCheckerService.getServiceReferralCount(influencerId, serviceId);

// Get all service limits
const limits = maxReferralCheckerService.getServiceReferralLimits();

// Get influencer's referral status
const status = maxReferralCheckerService.getInfluencerReferralStatus(influencerId);

// Get summary of approaching max
const summary = maxReferralCheckerService.getApproachingMaxSummary();
```

### React Hooks

```typescript
import { useMaxReferralAlerts } from '@/components/MaxReferralNotifications';

const MyComponent = () => {
  const { alerts, unreadCount, markAsRead, acknowledge, archive } = useMaxReferralAlerts();

  return (
    <div>
      <p>Unread: {unreadCount}</p>
      {alerts.map(alert => (
        <div key={alert.id}>
          {alert.influencerName} - {alert.serviceName}
          <button onClick={() => markAsRead(alert.id)}>Mark Read</button>
          <button onClick={() => acknowledge(alert.id)}>Acknowledge</button>
          <button onClick={() => archive(alert.id)}>Archive</button>
        </div>
      ))}
    </div>
  );
};
```

## Events

The system uses custom events for real-time updates:

```typescript
// Listen for max referral alerts
window.addEventListener('maxReferralAlertTriggered', (event) => {
  const alert = event.detail;
  console.log(`Alert for ${alert.influencerName}: ${alert.currentReferrals}/${alert.maxReferrals}`);
});

// Listen for alert updates
window.addEventListener('maxReferralAlertsUpdated', () => {
  console.log('Alerts have been updated');
});
```

## Data Structure

### MaxReferralAlert
```typescript
interface MaxReferralAlert {
  id: string;                    // Unique alert identifier
  influencerId: number;          // Influencer who reached max
  influencerName: string;        // Influencer name for display
  serviceId: string;             // Service ID
  serviceName: string;           // Service name for display
  maxReferrals: number;          // Max threshold for this service
  currentReferrals: number;      // Current referral count
  timestamp: string;             // ISO timestamp when alert was created
  isRead: boolean;               // Whether admin has read it
  status: 'active' | 'acknowledged' | 'archived'; // Alert status
}
```

## Storage

- **localStorage Key**: `pitch_powerhouse_max_referral_alerts`
- **Format**: JSON array of `MaxReferralAlert` objects
- **Persistence**: Auto-saved after each change
- **Cleanup**: Auto-cleanup of alerts older than 30 days

## Integration Points

### 1. Order Creation
Max referral check is automatically triggered when order is created:
```typescript
// In ordersStore.ts createOrder function
if (orderData.influencerId && orderData.serviceId) {
  maxReferralCheckerService.checkMaxReferralThreshold(
    influencerId,
    orderData.serviceId
  );
}
```

### 2. Real-Time Sync
Alerts are synced via dataSync system:
```typescript
getDataSyncEmitter().emit('maxReferralAlerts', alert);
```

### 3. Admin Configuration
Admin can configure limits via services interface:
```typescript
// Services have minReferrals and maxReferrals properties
interface Service {
  minReferrals?: number;        // Minimum referrals needed
  maxReferrals?: number;        // Maximum referrals allowed
  // ... other properties
}
```

## Testing

### Manual Testing

1. **Set Service Limit**:
   - Admin: Set max referrals for a service to 5
   - Create orders for that service

2. **Trigger Alert**:
   - Create 5 orders through same influencer
   - Should see notification after 5th order

3. **Check Alert Management**:
   - Mark alerts as read
   - Acknowledge alerts
   - Archive old alerts

### Test Code

```typescript
import { maxReferralNotificationStore } from '@/lib/maxReferralNotificationStore';
import { maxReferralCheckerService } from '@/lib/maxReferralCheckerService';

// Manually create test alert
maxReferralNotificationStore.createAlert({
  influencerId: 1,
  influencerName: 'Test Influencer',
  serviceId: 'pitch-deck-standard',
  serviceName: 'Pitch Deck Creation',
  maxReferrals: 50,
  currentReferrals: 50,
});

// Check referral status
const status = maxReferralCheckerService.getInfluencerReferralStatus(1);
console.log(status);

// Get approaching max summary
const summary = maxReferralCheckerService.getApproachingMaxSummary();
console.log(summary);
```

## Customization

### Change Notification Position
```typescript
<MaxReferralNotificationBanner position="bottom" />
```

### Change Auto-Hide Duration
```typescript
<MaxReferralNotificationBanner autoHideDuration={5000} /> // 5 seconds
```

### Show Only Unread
```typescript
<MaxReferralAlertCenter displayArchived={false} />
```

### Limit Number of Displayed Alerts
```typescript
<MaxReferralAlertCenter limit={10} />
```

## Best Practices

1. **Set Realistic Limits**: Consider market demand and influencer capacity
2. **Regular Cleanup**: Archive old alerts monthly
3. **Notify Team**: Send email/SMS when referral max is reached
4. **Monitor Trends**: Track which services hit limits frequently
5. **Adjust Dynamically**: Modify limits based on business needs
6. **Keep History**: Archive alerts for record-keeping (don't delete)

## Troubleshooting

### Alerts Not Appearing
1. Check if `maxReferrals` is set for the service
2. Verify `influencerId` and `serviceId` are correct
3. Check browser console for errors
4. Clear localStorage and try again

### Duplicate Alerts
1. System checks for existing active alerts before creating new one
2. If duplicates appear, use `resetAlerts()` to clear

### Notifications Not Showing
1. Ensure `MaxReferralNotificationBanner` component is rendered
2. Check CSS is properly loading (Tailwind)
3. Verify event listeners are attached

### Data Not Persisting
1. Check localStorage is enabled
2. Verify quota not exceeded
3. Check localStorage key: `pitch_powerhouse_max_referral_alerts`

## Future Enhancements

1. **Email Notifications**: Send email to admin/influencer when max reached
2. **SMS Alerts**: SMS notification for VIP influencers
3. **Webhook Integration**: Call external systems on max referral
4. **Dynamic Limits**: Adjust limits based on time period or conditions
5. **Auto-Pausing**: Automatically pause influencer referral link when max reached
6. **Analytics**: Track trends and patterns in max referral hits
7. **Bulk Operations**: Mass update limits for multiple services
8. **Schedule-Based**: Set different limits for different seasons/campaigns

## Support

For issues or questions, refer to:
- Commission documentation: `COMMISSION_DOCUMENTATION_INDEX.md`
- System architecture: `SYSTEM_ARCHITECTURE.md`
- Real-time sync guide: `REAL_TIME_SYNC_SUMMARY.md`
