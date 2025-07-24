// Subscription and billing related types
import {
  MembershipTier,
  PaymentProvider,
  PaymentMethodType,
  InvoiceStatus,
  BillingInterval
} from '../enums';

// Resource limits based on membership tier
export interface ResourceLimits {
  imagesPerMonth: number;
  templatesPerMonth: number;
  storageQuotaGB: number;
  apiCallsPerDay: number;
  maxConcurrentSessions: number;
  allowedImageSizes: string[];
  allowedFormats: string[];
  supportPriority: 'standard' | 'priority' | 'premium';
  customBranding: boolean;
  apiAccess: boolean;
  exportFormats: string[];
}

// Payment method details interface
export interface PaymentMethodDetails {
  // Credit/Debit Card details
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  
  // Bank account details
  bankName?: string;
  accountLast4?: string;
  routingNumber?: string;
  
  // PayPal details
  paypalEmail?: string;
  paypalAccountId?: string;
  
  // Additional metadata
  nickname?: string;
  billingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
}

// Invoice line item interface
export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  metadata?: Record<string, any>;
}

// Usage metrics interface (using different name to avoid conflict)
export interface UsageMetrics {
  userId: string;
  membershipId: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  imagesGenerated: number;
  templatesCreated: number;
  storageUsedBytes: number;
  apiCallsToday: number;
  concurrentGenerations: number;
  last30DaysUsage: {
    images: number;
    storage: number;
    apiCalls: number;
  };
  utilizationPercentage: {
    images: number;
    storage: number;
    apiCalls: number;
    sessions: number;
  };
}