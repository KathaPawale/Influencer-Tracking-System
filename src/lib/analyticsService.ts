// Analytics Service - Automatic tracking of user events
import { supabase } from '@/integrations/supabase/client';

export interface AnalyticsEvent {
  eventType: 'page_view' | 'click' | 'add_to_cart' | 'checkout' | 'purchase' | 'referral_click' | 'download' | 'signup' | 'login' | 'button_click' | 'form_submit';
  eventName: string;
  userId?: string;
  data?: Record<string, any>;
  timestamp?: Date;
}

class AnalyticsService {
  private sessionId: string;
  private eventBuffer: AnalyticsEvent[] = [];
  private bufferTimeout: NodeJS.Timeout | null = null;
  private readonly BUFFER_SIZE = 5;
  private readonly BUFFER_TIME = 5000; // 5 seconds

  constructor() {
    this.sessionId = this.generateSessionId();
    this.setupPageTracking();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Track page views automatically
  private setupPageTracking() {
    if (typeof window !== 'undefined') {
      window.addEventListener('load', () => {
        this.trackEvent({
          eventType: 'page_view',
          eventName: 'Page Loaded',
          data: {
            url: window.location.href,
            title: document.title,
            referrer: document.referrer,
          }
        });
      });
    }
  }

  // Track any event
  public trackEvent(event: AnalyticsEvent) {
    const enrichedEvent: AnalyticsEvent = {
      ...event,
      timestamp: event.timestamp || new Date(),
      data: {
        ...event.data,
        sessionId: this.sessionId,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        url: typeof window !== 'undefined' ? window.location.href : '',
      }
    };

    this.eventBuffer.push(enrichedEvent);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 Analytics Event:', enrichedEvent);
    }

    // Send buffer if full or flush on timeout
    if (this.eventBuffer.length >= this.BUFFER_SIZE) {
      this.flushEvents();
    } else {
      this.resetBufferTimeout();
    }
  }

  // Track button clicks
  public trackButtonClick(buttonName: string, metadata?: Record<string, any>) {
    this.trackEvent({
      eventType: 'button_click',
      eventName: `Button Clicked: ${buttonName}`,
      data: {
        buttonName,
        ...metadata,
      }
    });
  }

  // Track form submissions
  public trackFormSubmit(formName: string, formData?: Record<string, any>) {
    this.trackEvent({
      eventType: 'form_submit',
      eventName: `Form Submitted: ${formName}`,
      data: {
        formName,
        formData,
      }
    });
  }

  // Track purchases
  public trackPurchase(orderId: string, amount: number, serviceDetails?: Record<string, any>) {
    this.trackEvent({
      eventType: 'purchase',
      eventName: 'Purchase Completed',
      data: {
        orderId,
        amount,
        ...serviceDetails,
      }
    });
  }

  // Track referral clicks
  public trackReferralClick(referralCode: string) {
    this.trackEvent({
      eventType: 'referral_click',
      eventName: 'Referral Link Clicked',
      data: {
        referralCode,
      }
    });
  }

  private resetBufferTimeout() {
    if (this.bufferTimeout) {
      clearTimeout(this.bufferTimeout);
    }
    this.bufferTimeout = setTimeout(() => {
      if (this.eventBuffer.length > 0) {
        this.flushEvents();
      }
    }, this.BUFFER_TIME);
  }

  private async flushEvents() {
    if (this.eventBuffer.length === 0) return;

    const eventsToSend = [...this.eventBuffer];
    this.eventBuffer = [];

    try {
      // In production, this would send to Supabase
      // For now, we'll store in localStorage
      const existingEvents = this.getStoredEvents();
      const allEvents = [...existingEvents, ...eventsToSend];
      
      // Keep last 500 events
      const recentEvents = allEvents.slice(-500);
      localStorage.setItem('analytics_events', JSON.stringify(recentEvents));

      console.log(`✅ Flushed ${eventsToSend.length} analytics events`);
    } catch (error) {
      console.error('Failed to flush analytics events:', error);
      // Re-add to buffer if failed
      this.eventBuffer = [...eventsToSend, ...this.eventBuffer];
    }
  }

  private getStoredEvents(): AnalyticsEvent[] {
    try {
      const stored = localStorage.getItem('analytics_events');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  // Get analytics summary
  public getAnalyticsSummary() {
    const events = this.getStoredEvents();
    
    return {
      totalEvents: events.length,
      eventsByType: this.groupBy(events, 'eventType'),
      uniquePages: new Set(events.map(e => e.data?.url)).size,
      lastUpdated: new Date(),
    };
  }

  private groupBy(array: any[], key: string): Record<string, number> {
    return array.reduce((result, item) => {
      const groupKey = item[key];
      result[groupKey] = (result[groupKey] || 0) + 1;
      return result;
    }, {});
  }

  // Flush on page unload
  public setupPageUnloadTracking() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.flushEvents();
      });
    }
  }
}

// Singleton instance
export const analytics = new AnalyticsService();

// Initialize tracking
if (typeof window !== 'undefined') {
  analytics.setupPageUnloadTracking();
}
