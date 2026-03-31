import { useEffect } from 'react';
import { getServices } from '@/lib/servicesStore';
import { getServiceStats, createServiceStatCard } from '@/lib/serviceStatsStore';

/**
 * Hook to ensure stat cards are created for all services
 * Automatically creates missing stat cards on first load
 */
export const useEnsureServiceStatCards = () => {
  useEffect(() => {
    try {
      const allServices = getServices();
      const existingStats = getServiceStats();
      
      console.log(`🔄 useEnsureServiceStatCards: Checking ${allServices.length} services`);
      console.log(`📊 Existing stats: ${existingStats.length}`);

      // Create stat cards for services that don't have one
      let cardsCreated = 0;
      allServices.forEach((service) => {
        const hasStatCard = existingStats.some((stat) => stat.serviceId === service.id);
        if (!hasStatCard) {
          createServiceStatCard(service.id, service.name, service);
          cardsCreated++;
        }
      });
      
      if (cardsCreated > 0) {
        console.log(`✅ Created ${cardsCreated} new service stat cards`);
      }
    } catch (error) {
      console.error('Error in useEnsureServiceStatCards:', error);
    }
  }, []);
};
