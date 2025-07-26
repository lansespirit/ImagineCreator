import {
  MembershipTier,
  SubscriptionStatus,
  PaymentProvider,
  BillingInterval,
  PaymentMethodType,
  InvoiceStatus,
} from '../enums';

// =====================================================
// RESOURCE LIMITS AND QUOTAS
// =====================================================

export interface ResourceLimits {
  // Generation limits
  imagesPerMonth: number;
  templatesPerMonth: number;
  concurrentGenerations: number;

  // Storage limits
  storageQuotaGB: number;
  maxFileSize: number; // bytes

  // API access
  apiCallsPerDay: number;
  apiCallsPerMinute: number;

  // Session limits
  maxConcurrentSessions: number;
  sessionTimeoutMinutes: number;

  // Advanced features
  priorityQueue: boolean;
  bulkOperations: boolean;
  customTemplates: boolean;
  teamCollaboration: boolean;
  advancedAnalytics: boolean;
  whiteLabel: boolean;
}

export interface UsageMetrics {
  // Current period usage
  currentPeriodStart: Date;
  currentPeriodEnd: Date;

  // Usage counters
  imagesGenerated: number;
  templatesCreated: number;
  storageUsedBytes: number;
  apiCallsToday: number;
  concurrentGenerations: number;

  // Historical data
  last30DaysUsage: {
    images: number;
    storage: number;
    apiCalls: number;
  };

  // Utilization percentages
  utilizationPercentage: {
    images: number;
    storage: number;
    apiCalls: number;
    sessions: number;
  };
}

// =====================================================
// MEMBERSHIP AND SUBSCRIPTION TYPES
// =====================================================

export interface MembershipConfiguration {
  tier: MembershipTier;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  limits: ResourceLimits;
  features: string[];
  popular?: boolean;
  enterprise?: boolean;
}

export interface UserMembership {
  id: string;
  userId: string;
  tier: MembershipTier;
  tierStartDate: Date;
  tierEndDate?: Date;
  customLimits?: Partial<ResourceLimits>;
  autoRenew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSubscription {
  id: string;
  userId: string;
  membershipId: string;
  provider: PaymentProvider;
  providerSubscriptionId: string;
  providerCustomerId: string;
  planId: string;
  status: SubscriptionStatus;
  amount: number;
  currency: string;
  billingInterval: BillingInterval;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  canceledAt?: Date;
  trialStart?: Date;
  trialEnd?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// =====================================================
// PAYMENT AND BILLING TYPES
// =====================================================

export interface PaymentMethod {
  id: string;
  userId: string;
  provider: PaymentProvider;
  providerPaymentMethodId: string;
  type: PaymentMethodType;
  details: PaymentMethodDetails;
  isDefault: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentMethodDetails {
  // Card details
  brand?: string;
  last4?: string;
  expiryMonth?: number;
  expiryYear?: number;

  // Bank account details
  bankName?: string;
  accountType?: string;
  routingNumber?: string;
  accountLast4?: string;

  // PayPal details
  paypalEmail?: string;

  // Common fields
  country?: string;
  currency?: string;
}

export interface Invoice {
  id: string;
  userId: string;
  subscriptionId?: string;
  invoiceNumber: string;
  provider: PaymentProvider;
  providerInvoiceId?: string;
  status: InvoiceStatus;
  amount: number;
  currency: string;
  taxAmount: number;
  totalAmount: number;
  dueDate: Date;
  paidDate?: Date;
  periodStart: Date;
  periodEnd: Date;
  lineItems: InvoiceLineItem[];
  paymentMethodId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  taxRate?: number;
  taxAmount?: number;
}

// =====================================================
// SUBSCRIPTION MANAGEMENT DTOS
// =====================================================

export interface CreateSubscriptionRequest {
  planId: string;
  paymentProvider: PaymentProvider;
  paymentMethodId?: string;
  billingInterval: BillingInterval;
  promoCode?: string;
}

export interface UpdateSubscriptionRequest {
  planId?: string;
  billingInterval?: BillingInterval;
  paymentMethodId?: string;
}

export interface CancelSubscriptionRequest {
  reason?: string;
  feedback?: string;
  cancelImmediately?: boolean;
}

export interface UpgradeSubscriptionRequest {
  targetTier: MembershipTier;
  billingInterval?: BillingInterval;
  paymentMethodId?: string;
  promoCode?: string;
}

// =====================================================
// USAGE TRACKING TYPES
// =====================================================

export interface UsageUpdate {
  userId: string;
  action: 'IMAGE_GENERATED' | 'TEMPLATE_CREATED' | 'API_CALL' | 'STORAGE_USED';
  amount: number;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface UsageAlert {
  userId: string;
  resourceType: keyof ResourceLimits;
  currentUsage: number;
  limit: number;
  percentageUsed: number;
  alertLevel: 'WARNING' | 'CRITICAL';
  timestamp: Date;
}

export interface UsageReport {
  userId: string;
  period: {
    start: Date;
    end: Date;
  };
  breakdown: {
    images: {
      count: number;
      breakdown: Record<string, number>;
    };
    storage: {
      totalBytes: number;
      breakdown: Record<string, number>;
    };
    apiCalls: {
      count: number;
      breakdown: Record<string, number>;
    };
  };
  projections: {
    imagesProjected: number;
    storageProjected: number;
    apiCallsProjected: number;
  };
}

// =====================================================
// BUSINESS LOGIC TYPES
// =====================================================

export interface TierComparisonResult {
  canUpgrade: boolean;
  canDowngrade: boolean;
  availableUpgrades: MembershipTier[];
  availableDowngrades: MembershipTier[];
  restrictions: string[];
}

export interface PlanRecommendation {
  recommendedTier: MembershipTier;
  reason: string;
  confidence: number;
  potentialSavings?: number;
  features: string[];
}

export interface SubscriptionHealth {
  status: 'HEALTHY' | 'AT_RISK' | 'CRITICAL';
  issues: string[];
  recommendations: string[];
  nextBillingDate: Date;
  daysUntilRenewal: number;
}

// =====================================================
// WEBHOOK AND EVENT TYPES
// =====================================================

export interface SubscriptionWebhookEvent {
  id: string;
  type:
    | 'subscription.created'
    | 'subscription.updated'
    | 'subscription.canceled'
    | 'payment.succeeded'
    | 'payment.failed';
  data: {
    subscriptionId: string;
    customerId: string;
    status: SubscriptionStatus;
    previousStatus?: SubscriptionStatus;
  };
  provider: PaymentProvider;
  timestamp: Date;
}

export interface PaymentWebhookEvent {
  id: string;
  type: 'payment.succeeded' | 'payment.failed' | 'payment.refunded';
  data: {
    paymentId: string;
    subscriptionId: string;
    amount: number;
    currency: string;
    status: string;
  };
  provider: PaymentProvider;
  timestamp: Date;
}
