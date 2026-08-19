export enum AppPlatform {
  Apple = 'apple',
  Google = 'google',
}

export enum SubscriptionStatus {
  inactive = 'inactive',
  active = 'active',
  trial = 'trial',
  cancelled = 'cancelled'
}

export enum SubscriptionEvent {
  initialPurchase = 'INITIAL_PURCHASE',
  test = 'TEST',
  renewal = 'RENEWAL',
  cancel = 'CANCELLATION',
  reenable = 'UNCANCELLATION',
  billingIssue = 'BILLING_ISSUE',
  productChange = 'PRODUCT_CHANGE',
}

export interface ISubscriptionDetails {
  active: boolean;
  cancellation_date_ms: string | undefined;
  expiration_date_ms: string;
  original_purchase_date_ms: string;
  last_renewal_date_ms: string | undefined;
  last_transaction: ISubscriptionTransaction;
  is_trial_period: boolean;
  is_in_intro_offer_period: boolean;
  subscription_id: string;
}

export interface ISubscriptionTransaction {
  transactionId: string;
  transactionDate: number;
  transactionReceipt: string;
  productId: string;
  platform: AppPlatform;
}

export interface IAppleInAppSubscription {
  cancellation_date_ms: string;
  product_id: string;
  expires_date_ms: string;
  transaction_id: string;
  is_trial_period: 'true' | 'false' | undefined;
  is_in_intro_offer_period: 'true' | 'false' | undefined;
  is_upgrading: boolean;
}

export interface IAppleSubscriptionReceipt {
  app_item_id: number;
  bundle_id: string;
  in_app: IAppleInAppSubscription[];
}

export interface IAppleSubscriptionResponse {
  environment: 'Sandbox' | 'Production';
  'is-retryable': boolean;
  receipt: IAppleSubscriptionReceipt;
  status: number;
  latest_receipt_info: IAppleInAppSubscription[];
}
