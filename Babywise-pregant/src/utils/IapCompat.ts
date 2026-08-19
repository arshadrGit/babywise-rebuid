import { Platform } from 'react-native';
import * as RNIap from 'react-native-iap';

/**
 * Compatibility helpers for react-native-iap v14.
 *
 * v14 removed `Purchase.transactionReceipt`. The backend Cloud Functions
 * (updateSubscriptionData / checkSubscriptionExpiry) still expect the v13
 * payload, so these helpers reproduce the exact same strings v13 sent:
 *
 *   iOS     - the base64 App Store receipt, via getReceiptDataIOS()
 *             (v14's `purchaseToken` is a StoreKit 2 JWS, which the
 *             backend's /verifyReceipt validation would reject)
 *   Android - `dataAndroid`, the original purchase JSON blob, which
 *             contains the purchaseToken the upgrade flow parses out
 */
export async function getTransactionReceipt(
    purchase: RNIap.Purchase | undefined | null
): Promise<string> {
    if (!purchase) {
        return '';
    }

    if (Platform.OS === 'ios') {
        try {
            const receipt = await RNIap.getReceiptDataIOS();
            if (receipt) {
                return receipt;
            }
        } catch (e) {
            // eslint-disable-next-line no-restricted-syntax
            console.log('getReceiptDataIOS failed:', e);
        }
        // Fall back to the unified token so the purchase is not lost.
        return purchase.purchaseToken || '';
    }

    return (
        (purchase as RNIap.PurchaseAndroid).dataAndroid ||
        purchase.purchaseToken ||
        ''
    );
}

/**
 * v14 renamed the Android offer-details field to `subscriptionOfferDetailsAndroid`;
 * v15 deprecates that in favour of the cross-platform `subscriptionOffers`
 * (removal scheduled for OpenIAP 3.0). Prefer the new field, fall back to the
 * older ones so this keeps working across versions.
 */
export function getOfferToken(product: any): string | undefined {
    const newOffer = product?.subscriptionOffers?.[0];
    if (newOffer?.offerTokenAndroid) {
        return newOffer.offerTokenAndroid;
    }
    const offers =
        product?.subscriptionOfferDetailsAndroid ||
        product?.subscriptionOfferDetails;
    return offers && offers.length > 0 ? offers[0].offerToken : undefined;
}

/**
 * v14 renamed `Product.productId` to `id`. Reads whichever is present.
 */
export function getProductId(product: any): string {
    return product?.id || product?.productId || '';
}

/**
 * Formatted price string for a subscription product.
 *
 * v14 changed `price` from a display string to a number and added
 * `displayPrice` for the formatted value; on Android the per-offer price
 * lives under `subscriptionOfferDetailsAndroid`.
 */
export function getDisplayPrice(product: any): string {
    // v15's standardized SubscriptionOffer carries a flat displayPrice.
    const newOffer = product?.subscriptionOffers?.[0];
    if (newOffer?.displayPrice) {
        return newOffer.displayPrice;
    }
    const offer =
        product?.subscriptionOfferDetailsAndroid?.[0] ||
        product?.subscriptionOfferDetails?.[0];
    const phase = offer?.pricingPhases?.pricingPhaseList?.[0];
    if (phase?.formattedPrice) {
        return phase.formattedPrice;
    }
    if (product?.displayPrice) {
        return product.displayPrice;
    }
    return product?.price != null ? String(product.price) : '';
}

/**
 * Currency code for a subscription product.
 */
export function getCurrency(product: any): string {
    const newOffer = product?.subscriptionOffers?.[0];
    if (newOffer?.currency) {
        return newOffer.currency;
    }
    const offer =
        product?.subscriptionOfferDetailsAndroid?.[0] ||
        product?.subscriptionOfferDetails?.[0];
    const phase = offer?.pricingPhases?.pricingPhaseList?.[0];
    return phase?.priceCurrencyCode || product?.currency || '';
}

/**
 * Builds the v14 `requestPurchase` argument for a subscription.
 *
 * v13's `requestSubscription({sku, subscriptionOffers, purchaseTokenAndroid,
 * prorationModeAndroid})` became `requestPurchase({type: 'subs', request: {...}})`
 * with per-platform props.
 */
export function buildSubscriptionRequest(params: {
    sku: string;
    offerToken?: string;
    /** Existing purchase token, for an upgrade/downgrade replacement. */
    upgradeToken?: string;
    replacementMode?: RNIap.SubscriptionReplacementModeAndroid;
    /** Product ID currently subscribed to; required for item-level replacement. */
    oldProductId?: string;
}): any {
    const { sku, offerToken, upgradeToken, replacementMode, oldProductId } =
        params;

    const google: any = { skus: [sku] };
    if (offerToken) {
        google.subscriptionOffers = [{ sku, offerToken }];
    }
    if (upgradeToken) {
        google.purchaseToken = upgradeToken;
        if (replacementMode && oldProductId) {
            google.subscriptionProductReplacementParams = {
                oldProductId,
                replacementMode
            };
        }
    }

    return {
        type: 'subs' as const,
        request: {
            apple: { sku },
            google
        }
    };
}

/**
 * v14's requestPurchase resolves to a Purchase, an array of them, or void.
 * Normalises to a single Purchase.
 */
export function firstPurchase(res: any): any {
    if (!res) {
        return null;
    }
    return Array.isArray(res) ? res[0] : res;
}
