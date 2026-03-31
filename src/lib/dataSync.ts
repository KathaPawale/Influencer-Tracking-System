// Data Synchronization Event System
// Enables real-time updates across components when data changes

type DataType = 'influencers' | 'services' | 'coupons' | 'orders' | 'commissions';
type DataChangeCallback = (data: any) => void;

interface Listener {
  callback: DataChangeCallback;
  dataType: DataType;
}

class DataSyncEmitter {
  private listeners: Listener[] = [];
  private updateQueue: Array<{ dataType: DataType; data: any }> = [];
  private isProcessing = false;

  /**
   * Subscribe to data changes
   * @param dataType - Type of data to listen for
   * @param callback - Function to call when data changes
   * @returns Unsubscribe function
   */
  on(dataType: DataType, callback: DataChangeCallback): () => void {
    const listener: Listener = { dataType, callback };
    this.listeners.push(listener);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  /**
   * Unsubscribe from data changes
   */
  off(dataType: DataType, callback: DataChangeCallback): void {
    this.listeners = this.listeners.filter(
      (l) => !(l.dataType === dataType && l.callback === callback)
    );
  }

  /**
   * Emit data change event
   * @param dataType - Type of data that changed
   * @param data - New data
   */
  emit(dataType: DataType, data: any): void {
    this.updateQueue.push({ dataType, data });
    this.processQueue();
  }

  /**
   * Process update queue with small delay to batch updates
   */
  private processQueue(): void {
    if (this.isProcessing || this.updateQueue.length === 0) return;

    this.isProcessing = true;

    // Use requestAnimationFrame for performance
    if (typeof window !== 'undefined' && window.requestAnimationFrame) {
      window.requestAnimationFrame(() => {
        this.flushQueue();
      });
    } else {
      // Fallback to setTimeout
      setTimeout(() => {
        this.flushQueue();
      }, 16); // ~60fps
    }
  }

  /**
   * Process all queued updates
   */
  private flushQueue(): void {
    while (this.updateQueue.length > 0) {
      const { dataType, data } = this.updateQueue.shift()!;

      // Notify all listeners for this data type
      this.listeners.forEach((listener) => {
        if (listener.dataType === dataType) {
          try {
            listener.callback(data);
          } catch (error) {
            console.error(
              `Error in listener for ${dataType}:`,
              error
            );
          }
        }
      });
    }

    this.isProcessing = false;

    // Check if more items were added during processing
    if (this.updateQueue.length > 0) {
      this.processQueue();
    }
  }

  /**
   * Clear all listeners
   */
  clear(): void {
    this.listeners = [];
    this.updateQueue = [];
  }

  /**
   * Get listener count for debugging
   */
  getListenerCount(dataType?: DataType): number {
    if (!dataType) return this.listeners.length;
    return this.listeners.filter((l) => l.dataType === dataType).length;
  }
}

// Global data sync emitter instance
let emitterInstance: DataSyncEmitter | null = null;

/**
 * Get or create the global data sync emitter
 */
export const getDataSyncEmitter = (): DataSyncEmitter => {
  if (!emitterInstance) {
    emitterInstance = new DataSyncEmitter();
  }
  return emitterInstance;
};

/**
 * Subscribe to influencer data changes
 */
export const onInfluencersChange = (
  callback: (influencers: any[]) => void
): (() => void) => {
  return getDataSyncEmitter().on('influencers', callback);
};

/**
 * Subscribe to services data changes
 */
export const onServicesChange = (
  callback: (services: any[]) => void
): (() => void) => {
  return getDataSyncEmitter().on('services', callback);
};

/**
 * Subscribe to coupons data changes
 */
export const onCouponsChange = (
  callback: (coupons: any[]) => void
): (() => void) => {
  return getDataSyncEmitter().on('coupons', callback);
};

/**
 * Subscribe to orders data changes
 */
export const onOrdersChange = (
  callback: (orders: any[]) => void
): (() => void) => {
  return getDataSyncEmitter().on('orders', callback);
};

/**
 * Subscribe to commissions data changes
 */
export const onCommissionsChange = (
  callback: (commissions: any[]) => void
): (() => void) => {
  return getDataSyncEmitter().on('commissions', callback);
};

/**
 * Notify all listeners about influencer data change
 */
export const notifyInfluencersChange = (influencers: any[]): void => {
  getDataSyncEmitter().emit('influencers', influencers);
};

/**
 * Notify all listeners about services data change
 */
export const notifyServicesChange = (services: any[]): void => {
  getDataSyncEmitter().emit('services', services);
};

/**
 * Notify all listeners about coupons data change
 */
export const notifyCouponsChange = (coupons: any[]): void => {
  getDataSyncEmitter().emit('coupons', coupons);
};

/**
 * Notify all listeners about orders data change
 */
export const notifyOrdersChange = (orders: any[]): void => {
  getDataSyncEmitter().emit('orders', orders);
};

/**
 * Notify all listeners about commissions data change
 */
export const notifyCommissionsChange = (commissions: any[]): void => {
  getDataSyncEmitter().emit('commissions', commissions);
};

/**
 * Generic subscription function
 */
export const subscribeToData = (
  dataType: DataType,
  callback: (data: any) => void
): (() => void) => {
  return getDataSyncEmitter().on(dataType, callback);
};

/**
 * Generic notification function
 */
export const notifyDataChange = (dataType: DataType, data: any): void => {
  getDataSyncEmitter().emit(dataType, data);
};

/**
 * Clear all listeners (useful for cleanup)
 */
export const clearAllListeners = (): void => {
  if (emitterInstance) {
    emitterInstance.clear();
  }
};

/**
 * Get debug info about active listeners
 */
export const getDataSyncDebugInfo = (): {
  totalListeners: number;
  listenersByType: Record<string, number>;
} => {
  const emitter = getDataSyncEmitter();
  return {
    totalListeners: emitter.getListenerCount(),
    listenersByType: {
      influencers: emitter.getListenerCount('influencers'),
      services: emitter.getListenerCount('services'),
      coupons: emitter.getListenerCount('coupons'),
      orders: emitter.getListenerCount('orders'),
      commissions: emitter.getListenerCount('commissions'),
    },
  };
};
