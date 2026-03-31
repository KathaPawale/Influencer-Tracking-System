# Service Stat Cards - Automatic Creation & Real-Time Tracking

## Overview
This system automatically creates and maintains stat cards for each service when an admin creates a new service. The feature is fully integrated with the real-time listening/syncing system.

## Implementation Details

### New Files Created

#### 1. **Service Stats Store** (`src/lib/serviceStatsStore.ts`)
- Tracks sales and revenue metrics per service
- Automatically persists to localStorage
- Integrates with the real-time dataSync system

**Key Functions:**
- `createServiceStatCard(serviceId, serviceName)` - Create a new stat card
- `updateServiceStats(serviceId, updates)` - Update service metrics
- `incrementServiceSales(serviceId, amount, revenue)` - Record a sale
- `getServiceStats()` - Retrieve all service stats
- `getTopServicesByRevenue(limit)` - Get top performing services
- `initializeServiceStatCards(services)` - Initialize stats for all services

#### 2. **Service Stat Cards Hook** (`src/hooks/useEnsureServiceStatCards.ts`)
- Ensures all services have stat cards on component mount
- Creates missing stat cards for existing services
- Prevents duplicate stat card creation

### Modified Files

#### 1. **Services Store** (`src/lib/servicesStore.ts`)
- Added automatic stat card creation on `addService()`
- Added automatic stat card deletion on `deleteService()`
- Integrated with real-time syncing

```typescript
// When a new service is created
addService(newService) → createServiceStatCard() → notifyServicesChange()

// When a service is deleted
deleteService(id) → deleteServiceStat(id) → notifyServicesChange()
```

#### 2. **Admin Dashboard** (`src/pages/admin/Dashboard.tsx`)
- Added "Service Performance" section showing stat cards for each service
- Displays:
  - Total revenue per service
  - Number of sales
  - Service name with truncation for long names
  - Visual styling with success color accent
- Stats are sorted by revenue (highest to lowest)
- Real-time updates when services are created

**Service Stat Card Features:**
- Green accent border (`border-l-success`)
- Package icon for visual identification
- Sales count badge
- Hover effects with shadow transition
- Responsive grid layout (2-4 columns depending on screen size)

### Real-Time Listening & Syncing

The system uses the existing **DataSync** emitter pattern:

```typescript
// When stats change, listeners are notified
notifyServicesChange(updatedStats)

// Listeners subscribe with
onServicesChange((stats) => {
  // Update UI with new stats
})
```

**Event Flow:**
```
Service Created/Updated
        ↓
createServiceStatCard() or updateServiceStats()
        ↓
saveServiceStats() → localStorage
        ↓
notifyServicesChange() → emit dataSync event
        ↓
All listening components updated in real-time
```

## Usage Examples

### Creating a New Service with Auto Stat Card
```typescript
import { addService } from '@/lib/servicesStore';

const newService = {
  id: `service-${Date.now()}`,
  name: 'New Consulting Service',
  price: 99999,
  // ... other properties
};

addService(newService);
// ✅ Stat card automatically created!
```

### Tracking a Sale for a Service
```typescript
import { incrementServiceSales } from '@/lib/serviceStatsStore';

// Record that this service made a sale
incrementServiceSales(
  'service-123',
  1,           // quantity sold
  99999        // revenue from sale
);
// Stat card automatically updated!
```

### Getting Top Services
```typescript
import { getTopServicesByRevenue } from '@/lib/serviceStatsStore';

const topServices = getTopServicesByRevenue(5);
// Returns 5 highest-earning services
```

## Data Structure

### ServiceStat Interface
```typescript
interface ServiceStat {
  serviceId: string;           // Unique service ID
  serviceName: string;         // Human-readable service name
  totalSales: number;          // Total number of sales
  totalRevenue: number;        // Total revenue from this service
  avgOrderValue: number;       // Average order value
  createdAt: string;           // ISO timestamp
  updatedAt: string;           // ISO timestamp
}
```

### Storage
- **Key**: `pitch_powerhouse_service_stats`
- **Location**: Browser localStorage
- **Format**: JSON array of ServiceStat objects

## Dashboard UI

### Service Performance Section
Located after main stats grid in Admin Dashboard.

**Features:**
- Shows all active services with stat cards
- Services sorted by revenue (highest to lowest)
- Each card displays:
  - Service revenue (formatted price)
  - Number of sales (in badge)
  - Service name
- Grid adapts to screen size (2 columns on mobile, 4 on desktop)
- Smooth animations on load

## Console Logging

The system includes helpful console logs for debugging:

```
✅ Stat card created for service: Service Name
📊 Service stats loaded: 5
📊 Existing stats: 5
🔄 useEnsureServiceStatCards: Checking 10 services
✅ Created 2 new service stat cards
📊 Initialized 3 service stat cards
```

## Integration Points

### With Order System
When an order is completed:
```typescript
// In payment processing
incrementServiceSales(orderedService.id, 1, orderTotal);
```

### With Real-Time Sync
Dashboard automatically refreshes when:
- New service created
- Service stat updated
- Service deleted

### With Existing Systems
- ✅ Works with localStorage persistence
- ✅ Works with dataSync real-time updates
- ✅ Works with influencer commission system
- ✅ Works with order tracking system

## Best Practices

1. **Always use `incrementServiceSales()`** when recording sales - it calculates avgOrderValue automatically
2. **Use `onServicesChange()` listener** in components that need real-time updates
3. **Call `refreshServiceStatsData()`** if manually updating stats locally
4. **Use `getServiceStatById()`** instead of searching through all stats
5. **Initialize stats early** using `useEnsureServiceStatCards` hook in main components

## Testing

To test the feature:

1. **Create a new service** in Admin → Services
   - ✅ Verify stat card appears in Dashboard → Service Performance
   
2. **Check localStorage**
   - Open DevTools → Application → localStorage
   - Look for key: `pitch_powerhouse_service_stats`

3. **Test real-time updates**
   - Create service in one tab
   - Verify stat card appears immediately in another tab

4. **Delete a service**
   - ✅ Verify stat card is removed from dashboard

## Troubleshooting

### Stat Cards Not Showing
- Check browser console for errors
- Verify localStorage is enabled
- Check that serviceStatsStore is imported correctly
- Run `useEnsureServiceStatCards()` hook in Dashboard

### Stats Not Updating
- Verify service was created with `addService()`
- Check dataSync listeners are connected
- Use browser DevTools to verify localStorage was updated

### Duplicate Stat Cards
- Cannot happen - system checks if stat exists before creating
- `createServiceStatCard()` has duplicate protection

## Future Enhancements

Possible additions:
- Export service stats to CSV
- Service performance charts/graphs
- Service performance alerts
- Service performance filtering
- Service tier-based stat tracking
- Historical stat archives

---

**Created**: March 30, 2026
**System**: Pitch Powerhouse Admin Dashboard
**Status**: ✅ Production Ready
