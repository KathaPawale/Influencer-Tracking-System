// Custom Hook for Real-time Data Synchronization
// Automatically fetches and updates data when changes occur

import { useState, useEffect, useCallback } from 'react';
import { getInfluencers, refreshInfluencersData } from '../lib/influencerStore';
import { getServices, refreshServicesData } from '../lib/servicesStore';
import { getCoupons, refreshCouponsData } from '../lib/couponsStore';
import {
  onInfluencersChange,
  onServicesChange,
  onCouponsChange,
} from '../lib/dataSync';

export type DataType = 'influencers' | 'services' | 'coupons';

interface UseSyncOptions {
  enabled?: boolean;
  refetchInterval?: number; // in milliseconds
  onError?: (error: Error) => void;
  subscribeToChanges?: boolean; // auto-subscribe to data changes
}

/**
 * Custom hook for real-time data synchronization
 *
 * @param dataType - Type of data to sync ('influencers', 'services', 'coupons')
 * @param options - Configuration options
 * @returns Object with data, loading, error, and refresh function
 *
 * @example
 * const { data: services, loading, refresh } = useSync('services', {
 *   refetchInterval: 3000,
 *   subscribeToChanges: true
 * });
 */
export const useSync = <T,>(
  dataType: DataType,
  options: UseSyncOptions = {}
) => {
  const {
    enabled = true,
    refetchInterval = 3000, // Default 3 seconds
    onError: onErrorCallback,
    subscribeToChanges = true,
  } = options;

  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number>(Date.now());

  // Fetch data based on type
  const fetchData = useCallback((): T[] => {
    try {
      let result: any[] = [];

      switch (dataType) {
        case 'influencers':
          refreshInfluencersData();
          result = getInfluencers();
          break;
        case 'services':
          refreshServicesData();
          result = getServices();
          break;
        case 'coupons':
          refreshCouponsData();
          result = getCoupons();
          break;
        default:
          throw new Error(`Unknown data type: ${dataType}`);
      }

      setData(result);
      setError(null);
      setLastUpdated(Date.now());
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      if (onErrorCallback) {
        onErrorCallback(error);
      }
      return [];
    } finally {
      setLoading(false);
    }
  }, [dataType, onErrorCallback]);

  // Subscribe to data changes
  useEffect(() => {
    if (!enabled || !subscribeToChanges) return;

    let unsubscribe: (() => void) | null = null;

    try {
      switch (dataType) {
        case 'influencers':
          unsubscribe = onInfluencersChange((newData) => {
            setData(newData);
            setLastUpdated(Date.now());
          });
          break;
        case 'services':
          unsubscribe = onServicesChange((newData) => {
            setData(newData);
            setLastUpdated(Date.now());
          });
          break;
        case 'coupons':
          unsubscribe = onCouponsChange((newData) => {
            setData(newData);
            setLastUpdated(Date.now());
          });
          break;
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      if (onErrorCallback) {
        onErrorCallback(error);
      }
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [dataType, enabled, subscribeToChanges, onErrorCallback]);

  // Initial fetch and periodic refetch
  useEffect(() => {
    if (!enabled) return;

    // Initial fetch
    fetchData();

    // Set up interval for periodic refetch
    if (refetchInterval > 0) {
      const interval = setInterval(() => {
        fetchData();
      }, refetchInterval);

      return () => clearInterval(interval);
    }

    return undefined;
  }, [enabled, refetchInterval, fetchData]);

  // Manual refresh function
  const refresh = useCallback(() => {
    setLoading(true);
    return fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refresh,
    lastUpdated,
    dataType,
  };
};

/**
 * Hook for influencers data with sensible defaults
 */
export const useSyncInfluencers = (options?: Omit<UseSyncOptions, 'refetchInterval'>) => {
  return useSync('influencers', {
    refetchInterval: 2000,
    ...options,
  });
};

/**
 * Hook for services data with sensible defaults
 */
export const useSyncServices = (options?: Omit<UseSyncOptions, 'refetchInterval'>) => {
  return useSync('services', {
    refetchInterval: 3000,
    ...options,
  });
};

/**
 * Hook for coupons data with sensible defaults
 */
export const useSyncCoupons = (options?: Omit<UseSyncOptions, 'refetchInterval'>) => {
  return useSync('coupons', {
    refetchInterval: 2000,
    ...options,
  });
};
