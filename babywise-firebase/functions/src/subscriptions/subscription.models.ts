import { ITokensByType } from "../token/token.model";
import { AppPlatform, NotificationType, SubscriptionState } from "./subscription.enums";


export interface ISubscriptionDetails {
  active: boolean;
  cancellation_date_ms?: string;
  expiration_date_ms?: string;
  original_purchase_date_ms?: string;
  last_renewal_date_ms?: string;
  last_transaction?: ISubscriptionTransaction;
  is_trial_period: boolean;
  is_in_intro_offer_period: boolean;
  subscription_id?: string;
  original_transaction_id?: string;
  subscription_state?: SubscriptionState;
}

export interface ISubscriptionTransaction {
  original_transaction_id: string | undefined;
  transactionId: string;
  transactionDate: number;
  transactionReceipt: string;
  productId: string;
  platform: AppPlatform;
  sandbox: boolean;
}

export interface IInAppSubscription {
  cancellation_date_ms?: string | undefined;
  expires_date_ms: string;
  is_trial_period: "true" | "false" | undefined;
  is_in_intro_offer_period: "true" | "false" | undefined;
  is_upgrading: boolean;
  original_purchase_date_ms: string;
  product_id: string;
  purchase_date_ms: string;
  transaction_id: string;
  original_transaction_id?: string;
}

export interface ISubscriptionReceipt {
  app_item_id: number;
  bundle_id: string;
  in_app: IInAppSubscription[];
}

export interface ISubscriptionVerify {
  subscriptionData: ISubscriptionDetails;
  tokens: ITokensByType
}


export interface IAppleUnifiedReceipt {
  /**
   * The environment for which the receipt was generated.
   * Possible values: Sandbox, Production
   */
  environment: "Sandbox" | "Production";

  /**
   * The latest, Base64-encoded transaction receipt. Note: this field is deprecated in the sandbox environment
   * Only returned for receipts that contain auto-renewable subscriptions.
   */
  latest_receipt: string;

  /**
   * An array that contains the latest 100 in-app purchase transactions of the decoded value in latest_receipt. 
   * This array excludes transactions for consumable products your app has marked as finished. 
   * The contents of this array are identical to those in responseBody.Latest_receipt_info in the verifyReceipt endpoint response for receipt validation.
   */
  latest_receipt_info: IInAppSubscription[];

  /**
   * An array where each element contains the pending renewal information for each auto-renewable subscription identified in product_id. 
   * The contents of this array are identical to those in responseBody.
   * Pending_renewal_info in the verifyReceipt endpoint response for receipt validation.
   */
  pending_renewal_info: IApplePendingRenewalInfo;
  
  /**
   * Either 0 if the receipt is valid, or a status code if there is an error. 
   * The status code reflects the status of the app receipt as a whole.
   */
  status: number;
}

export interface IAppleSubscriptionResponse extends IAppleUnifiedReceipt {
  /**
   * An indicator that an error occurred during the request. A value of 1 indicates a temporary issue; retry validation for this receipt at a later time. 
   * A value of 0 indicates an unresolvable issue; do not retry validation for this receipt. Only applicable to status codes 21100-21199.
   */
  "is-retryable": boolean;

  /**
   * A JSON representation of the receipt that was sent for verification.
   */
  receipt: ISubscriptionReceipt;
}

export interface IApplePendingRenewalInfo {
  /**
   * The current renewal preference for the auto-renewable subscription. The value for this key corresponds to the productIdentifier property of the product that the customer’s subscription renews. This field is only present if the user downgrades or crossgrades to a subscription of a different duration for the subsequent subscription period.
   */
  auto_renew_product_id: string;

  /**
   * The current renewal status for the auto-renewable subscription. For more information, see auto_renew_status.
   * Possible values: 1, 0
   */
  auto_renew_status: string;

  /**
   * The reason a subscription expired. This field is only present for a receipt that contains an expired, auto-renewable subscription.
   * Possible values: 1, 2, 3, 4, 5
   */
  expiration_intent?: string;

  /**
   * The time at which the grace period for subscription renewals expires, in a date-time format similar to the ISO 8601.
   */
  grace_period_expires_date?: string;

  /**
   * The time at which the grace period for subscription renewals expires, in UNIX epoch time format, in milliseconds. This key is only present for apps that have Billing Grace Period enabled and when the user experiences a billing error at the time of renewal. Use this time format for processing dates.
   */
  grace_period_expires_date_ms?: string;

  /**
   * The time at which the grace period for subscription renewals expires, in the Pacific Time zone.
   */
  grace_period_expires_date_pst?: string;

  /**
   * A flag that indicates Apple is attempting to renew an expired subscription automatically. This field is only present if an auto-renewable subscription is in the billing retry state. For more information, see is_in_billing_retry_period.
   * Possible values: 1, 0
   */
  is_in_billing_retry_period?: string;

  /**
   * The reference name of a subscription offer you configured in App Store Connect. This field is present when a customer redeemed a subscription offer code. For more information, see offer_code_ref_name.
   */
  offer_code_ref_name?: string;

  /**
   * The transaction identifier of the original purchase.
   */
  original_transaction_id: string;

  /**
   * The price consent status for a subscription price increase. This field is present only if App Store notified the customer of the price increase. The default value is "0" and changes to "1" if the customer consents.
   * Possible values: 1, 0
   */
  price_consent_status?: string;

  /**
   * The unique identifier of the product purchased. You provide this value when creating the product in App Store Connect, and it corresponds to the productIdentifier property of the SKPayment object stored in the transaction’s payment property.
   */
  product_id: string;
}

export interface IAppleSubscriptionNofitcation {
  /**
   * An identifier that App Store Connect generates and the App Store uses to uniquely identify the auto-renewable subscription that the user’s subscription renews. Treat this value as a 64-bit integer.
   */
  auto_renew_adam_id?: string;

  /**
   * The product identifier of the auto-renewable subscription that the user’s subscription renews.
   */
  auto_renew_product_id?: string;

  /**
   * The current renewal status for an auto-renewable subscription product. Note that these values are different from those of the auto_renew_status in the receipt.
   * Possible values: true, false
   */
  auto_renew_status?: string;

  /**
   * The time at which the user turned on or off the renewal status for an auto-renewable subscription, in a date-time format similar to the ISO 8601 standard.
   */
  auto_renew_status_change_date?: string;

  /**
   * The time at which the user turned on or off the renewal status for an auto-renewable subscription, in UNIX epoch time format, in milliseconds. Use this time format to process dates.
   */
  auto_renew_status_change_date_ms?: string;

  /**
   * The time at which the user turned on or off the renewal status for an auto-renewable subscription, in the Pacific time zone.
   */
  auto_renew_status_change_date_pst?: string;

  /**
   * The environment for which App Store generated the receipt.
   * Possible values: Sandbox, PROD
   */
  environment: "PROD" | "Sandbox";

  /**
   * The reason a subscription expired. This field is only present for an expired auto-renewable subscription.
   */
  expiration_intent?: number;

  /**
   * The latest, Base64-encoded transaction receipt. This field appears in the notification instead of latest_receipt for expired transactions. Note: this field is deprecated in the sandbox environment.
   */
  latest_expired_receipt?: string;

  /**
   * The JSON representation of the value in latest_expired_receipt. This array appears in the notification instead of latest_receipt_info for expired transactions. Note: this field is deprecated in the sandbox environment
   */
  latest_expired_receipt_info?: IInAppSubscription[];

  /**
   * The latest, Base64-encoded transaction receipt. Note: this field is deprecated in the sandbox environment
   * Use the unified_receipt.Latest_receipt_infofield found in the unified_receipt object instead.
   */
  latest_receipt: string;

  /**
   * The JSON representation of the value in latest_receipt.This field is an array in the receipt, but is a single object in server-to-server notifications. Note: this field is deprecated in the sandbox environment.
   */
  latest_receipt_info: IInAppSubscription[];

  /**
   * The subscription event that triggered the notification.
   */
  notification_type: NotificationType;

  /**
   * The same value as the shared secret you submit in the password field of the requestBody when validating receipts.
   */
  password: string;

  /**
   * An object that contains information about the most-recent, in-app purchase transactions for the app.
   */
  unified_receipt: IAppleUnifiedReceipt;

  /**
   * A string that contains the app bundle ID.
   */
  bid: string;

  /**
   * A string that contains the app bundle version.
   */
  bvrs: string;
}

