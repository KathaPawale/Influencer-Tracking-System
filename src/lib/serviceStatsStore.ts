// Service Statistics Store - tracks sales and revenue per service
import { notifyServicesChange } from './dataSync';

export interface ServiceStat {
  serviceId: string;
  serviceName: string;
  totalSales: number;
  totalRevenue: number;
  avgOrderValue: number;
  category?: string;           // Service category
  price?: number;              // Service price
  featuresCount?: number;      // Number of features
  popular?: boolean;           // Is service popular
  createdAt: string;
  updatedAt: string;
}

const SERVICE_STATS_STORAGE_KEY = 'pitch_powerhouse_service_stats';

// Get all service stats from localStorage
const getAllServiceStats = (): ServiceStat[] => {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(SERVICE_STATS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

// Shared service stats data
export let serviceStatsData: ServiceStat[] = getAllServiceStats();

// Save service stats to localStorage
const saveServiceStats = (stats: ServiceStat[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SERVICE_STATS_STORAGE_KEY, JSON.stringify(stats));
    serviceStatsData = stats;
  } catch (error) {
    console.error('Failed to save service stats:', error);
  }
};

// Create stat card for new service
export const createServiceStatCard = (serviceId: string, serviceName: string, serviceData?: any): ServiceStat => {
  const newStat: ServiceStat = {
    serviceId,
    serviceName,
    totalSales: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
    category: serviceData?.category,
    price: serviceData?.price,
    featuresCount: serviceData?.features?.length || 0,
    popular: serviceData?.popular || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const currentStats = getAllServiceStats();
  const existingStat = currentStats.find((s) => s.serviceId === serviceId);

  if (!existingStat) {
    const updated = [...currentStats, newStat];
    saveServiceStats(updated);
    // Notify listeners about service stats change
    notifyServicesChange(updated);
    console.log(`✅ Stat card created for service: ${serviceName}`);
  }

  return newStat;
};

// Update service stats
export const updateServiceStats = (
  serviceId: string,
  updates: Partial<ServiceStat>
): void => {
  const updated = serviceStatsData.map((stat) =>
    stat.serviceId === serviceId
      ? {
          ...stat,
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      : stat
  );
  saveServiceStats(updated);
  // Notify listeners
  notifyServicesChange(updated);
};

// Increment service sales
export const incrementServiceSales = (
  serviceId: string,
  amount: number,
  revenue: number
): void => {
  const stat = serviceStatsData.find((s) => s.serviceId === serviceId);
  if (stat) {
    const newTotalSales = stat.totalSales + amount;
    const newTotalRevenue = stat.totalRevenue + revenue;
    const newAvgOrderValue = newTotalSales > 0 ? newTotalRevenue / newTotalSales : 0;

    updateServiceStats(serviceId, {
      totalSales: newTotalSales,
      totalRevenue: newTotalRevenue,
      avgOrderValue: newAvgOrderValue,
    });
  }
};

// Get all service stats
export const getServiceStats = (): ServiceStat[] => {
  return getAllServiceStats();
};

// Get service stat by ID
export const getServiceStatById = (serviceId: string): ServiceStat | undefined => {
  return getAllServiceStats().find((s) => s.serviceId === serviceId);
};

// Get top services by revenue
export const getTopServicesByRevenue = (limit: number = 5): ServiceStat[] => {
  return getAllServiceStats()
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, limit);
};

// Get top services by sales
export const getTopServicesBySales = (limit: number = 5): ServiceStat[] => {
  return getAllServiceStats()
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, limit);
};

// Delete service stat
export const deleteServiceStat = (serviceId: string): void => {
  const updated = serviceStatsData.filter((stat) => stat.serviceId !== serviceId);
  saveServiceStats(updated);
  // Notify listeners
  notifyServicesChange(updated);
};

// Refresh service stats data
export const refreshServiceStatsData = (): void => {
  serviceStatsData = getAllServiceStats();
};

/**
 * Initialize default stat cards for existing services
 * Call this on app initialization to ensure all services have stat cards
 */
export const initializeServiceStatCards = (services: any[]): void => {
  const existingStats = getAllServiceStats();
  let statsCreated = 0;

  services.forEach((service) => {
    const hasStat = existingStats.some((stat) => stat.serviceId === service.id);
    if (!hasStat) {
      createServiceStatCard(service.id, service.name, service);
      statsCreated++;
    }
  });

  if (statsCreated > 0) {
    console.log(`📊 Initialized ${statsCreated} service stat cards`);
  }
};
