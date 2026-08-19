import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as moment from "moment";
import axios from "axios";
import { google } from "googleapis";
import * as settings from "../settings.json";
import { HttpsError, onCall, onRequest, CallableRequest } from "firebase-functions/v2/https";
import { Response } from "express";

import {
  AppPlatform,
  NotificationType,
  SubscriptionState,
} from "./subscription.enums";
import {
  IAppleSubscriptionResponse,
  IInAppSubscription,
  ISubscriptionDetails,
  ISubscriptionTransaction,
  IAppleSubscriptionNofitcation,
  ISubscriptionVerify,
} from "./subscription.models";
import {
  addToken,
  availableTokensByUserId,
  trialTokensByUserId,
} from "../token/token";
import {
  TokenType,
  TokenSubscriptionType,
  ITokensByType,
} from "../token/token.model";

// import * as key from "../api-6429168329316855528-249217-58c507e26a89.json"; // JSON key file
import * as key from "../babywise-80aad-5302e4eb94ad.json"; // JSON key file
import { IUser } from "../user/user.model";
import { isUserAdmin } from "../admin/admin";
import { checkForInvalidData } from "../util/utils";

// const localTestReceiptUrl =
//  "https://656ee417-ee38-445a-a8ab-31747b72be59.mock.pstmn.io";
const testReciptUrl = "https://sandbox.itunes.apple.com";
const prodReciptUrl = "https://buy.itunes.apple.com";

// app secret is the same on all environments
const appleIapPassword = "34e0a9542b9a408589ee6aec6dbe2d26";

const authClient = new google.auth.JWT({
  email: key.client_email,
  key: key.private_key,
  scopes: ["https://www.googleapis.com/auth/androidpublisher"],
});

const playDeveloperApiClient = google.androidpublisher({
  version: "v3",
  auth: authClient,
});

const getLatestReceipt = (receipts: IInAppSubscription[]) => {
  if (!receipts || receipts.length < 1) {
    const errorMessage = `No data for latest receipt info`;
    console.error(errorMessage, JSON.stringify(receipts));
    throw new HttpsError("failed-precondition", errorMessage);
  }
  // get all receipt dates (in ms)
  const recieptDates = receipts.map((r) => parseInt(r.purchase_date_ms, 10));
  // find the index of the latest receipt
  const latestReceiptIndex = recieptDates.indexOf(Math.max(...recieptDates));

  return receipts[latestReceiptIndex];
};

const saveReciept = async (
  userId: string,
  receipt: string,
  output: {
    data: string;
    status: {
      code: string | number;
      text: string;
    };
    store: string;
  },
  sandboxMode = false
) => {
  const newHistoryRef = await admin
    .database()
    .ref(`receiptHistory/${userId}`)
    .push();

  await newHistoryRef.set({
    userId: userId,
    datetime: moment().toString(),
    input: {
      receipt: receipt,
      sandbox: sandboxMode,
    },
    output: output,
  });
};

const subscriptionCancel = (
  request: { userId: string; cancellationDateTime?: string; expiryCheck?: boolean }
): Promise<ITokensByType> => {
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      const { userId, cancellationDateTime, expiryCheck = false } = request;
      const cancellation_date =
        cancellationDateTime &&
        moment(cancellationDateTime, ["ms", moment.ISO_8601]).isValid()
          ? moment(cancellationDateTime, ["ms", moment.ISO_8601])
              .valueOf()
              .toString()
          : moment().valueOf().toString();

      console.log(`Cancelling subscription for ${userId}`, cancellation_date);

      await admin
        .database()
        .ref("users/" + userId)
        .child("subscription")
        .update({
          active: false,
          is_trial_period: false,
          cancellation_date_ms: cancellation_date,
          subscription_state: SubscriptionState.NoSubscription,
        });
      
      if (expiryCheck) {
        await admin
          .database()
          .ref("subscriptions/" + userId)
          .update({
            active: false,
            is_trial_period: false,
            cancellation_date_ms: cancellation_date,
            subscription_state: SubscriptionState.NoSubscription,
          });
      }

      const availableTokens = await availableTokensByUserId(userId);

      resolve(availableTokens);
    } catch (error) {
      console.error(JSON.stringify(error))
      reject(JSON.stringify(error));
    }
  });
};

const formatMSTimeOrNow = (timeMS: string | undefined) => {
  const now_ms = moment().valueOf().toString();
  return (
    (moment(timeMS, ["ms", moment.ISO_8601]).isValid() &&
      moment(timeMS, ["ms", moment.ISO_8601]).valueOf().toString()) ||
    now_ms
  );
};

const createSubscriptionDetails = (
  userId: string,
  transaction: ISubscriptionTransaction,
  latest_receipt: IInAppSubscription,
  expiryCheck: boolean
) => {
  if (!latest_receipt) {
    const errorMessage = `No data for latest receipt info, user id: ${userId}`;
    throw new HttpsError("failed-precondition", errorMessage);
  }

  const expiration_date_ms = latest_receipt.expires_date_ms;
  if (!expiration_date_ms) {
    const errorMessage = `No expiration data for latest receipt info, user id: ${userId}`;
    console.error(errorMessage, JSON.stringify(latest_receipt));
    throw new HttpsError("failed-precondition", errorMessage);
  }

  const product_id = latest_receipt.product_id;

  if (!product_id) {
    const errorMessage = `No product_id for latest receipt info, user id: ${userId}`;
    console.error(errorMessage, JSON.stringify(latest_receipt));
    throw new HttpsError("failed-precondition", errorMessage);
  }

  const active = !latest_receipt.cancellation_date_ms;
  const is_trial = latest_receipt.is_trial_period === "true";
  const is_intro_offer = latest_receipt.is_in_intro_offer_period === "true";
  const latest_renewal = formatMSTimeOrNow(latest_receipt.purchase_date_ms);
  const original_purchase_date_ms = latest_receipt.original_purchase_date_ms;
  const original_transaction_id = latest_receipt.original_transaction_id;
  const subscription_state = (!expiryCheck ? active : !(Date.now() > Number (expiration_date_ms)))
    ? SubscriptionState.Subscribed
    : SubscriptionState.NoSubscription;

  const subscriptionDetails: ISubscriptionDetails = {
    active: !expiryCheck ? active : !(Date.now() > Number (expiration_date_ms)),
    expiration_date_ms: expiration_date_ms,
    original_purchase_date_ms: original_purchase_date_ms,
    last_renewal_date_ms: latest_renewal,
    last_transaction: transaction,
    is_trial_period: is_trial,
    is_in_intro_offer_period: is_intro_offer,
    subscription_id: product_id,
    original_transaction_id: original_transaction_id,
    subscription_state: subscription_state,
  };

  if (latest_receipt.cancellation_date_ms) {
    subscriptionDetails.cancellation_date_ms = formatMSTimeOrNow(
      latest_receipt.cancellation_date_ms
    );
  }

  return subscriptionDetails;
};

const verifyAppleSubscription = (
  request: { transaction: ISubscriptionTransaction; userId: string; expiryCheck?: boolean }
): Promise<ISubscriptionDetails> => {
  const { transaction, userId, expiryCheck = false } = request;
  return new Promise<ISubscriptionDetails>(async (resolve, reject) => {
    try {
      const { sandbox, transactionReceipt } = transaction;

      console.log("apple url", sandbox ? testReciptUrl : prodReciptUrl);

      let receiptResponse = await axios.post<IAppleSubscriptionResponse>(
        `${sandbox ? testReciptUrl : prodReciptUrl}/verifyReceipt`,
        {
          "receipt-data": transactionReceipt,
          password: appleIapPassword,
        }
      );
      console.log("apple receiptResponse", JSON.stringify(receiptResponse));

      // Handle Sandbox redirect (21007)
      if (receiptResponse.data?.status === 21007 && !sandbox) {
        receiptResponse = await axios.post(`${testReciptUrl}/verifyReceipt`, {
          "receipt-data": transactionReceipt,
          password: appleIapPassword,
        });
      }

      const output = {
        data: JSON.stringify(receiptResponse.data),
        status: {
          code: receiptResponse.status,
          text: receiptResponse.statusText,
        },
        store: AppPlatform.Apple,
      };

      if (!expiryCheck) {
        await saveReciept(userId, transactionReceipt, output, sandbox); 
      }

      if (
        receiptResponse.status !== 200 ||
        receiptResponse.data?.status !== 0
      ) {
        const statusCode = (
          receiptResponse.data?.status || receiptResponse.status
        ).toString();
        const errorMessage = `Apple Error - StatusCode: ${statusCode} - Output: ${JSON.stringify(
          output
        )}`;
        throw new HttpsError("failed-precondition", errorMessage);
      }

      if (
        !receiptResponse?.data?.latest_receipt_info ||
        receiptResponse.data?.latest_receipt_info.length < 1
      ) {
        const errorMessage = `No data for latest receipt info - Output: ${JSON.stringify(
          output
        )}`;
        throw new HttpsError("failed-precondition", errorMessage);
      }
      const latest_receipt = getLatestReceipt(
        receiptResponse.data.latest_receipt_info
      );

      const expiration_date_ms = latest_receipt.expires_date_ms;
      if (!expiration_date_ms) {
        const errorMessage = `No expiration data for latest receipt info, user id: ${userId}`;
        console.error(errorMessage, JSON.stringify(latest_receipt));
        throw new HttpsError("failed-precondition", errorMessage);
      }

      const product_id = latest_receipt.product_id;

      if (!product_id) {
        const errorMessage = `No product_id for latest receipt info, user id: ${userId}`;
        console.error(errorMessage, JSON.stringify(latest_receipt));
        throw new HttpsError("failed-precondition", errorMessage);
      }

      const renewalInfo = receiptResponse?.data?.pending_renewal_info;
      const active =
        (renewalInfo?.auto_renew_status !== "1" ||
        !latest_receipt.cancellation_date_ms);
      const is_trial = latest_receipt.is_trial_period === "true";
      const is_intro_offer = latest_receipt.is_in_intro_offer_period === "true";
      // const renew_id = renewalInfo?.product_id ? renewalInfo?.product_id : product_id;
      const latest_renewal = formatMSTimeOrNow(latest_receipt.purchase_date_ms);

      const original_purchase_date_ms =
        latest_receipt.original_purchase_date_ms;
      const original_transaction_id = latest_receipt.original_transaction_id;
      const subscription_state = (!expiryCheck ? active : !(Date.now() > Number (expiration_date_ms)))
        ? SubscriptionState.Subscribed
        : SubscriptionState.NoSubscription;

        console.log("apple expiration_date_ms --->", expiration_date_ms);

      const subscriptionDetails: ISubscriptionDetails = {
        active: !expiryCheck ? active : !(Date.now() > Number (expiration_date_ms)),
        expiration_date_ms: expiration_date_ms,
        original_purchase_date_ms: original_purchase_date_ms,
        last_renewal_date_ms: latest_renewal,
        last_transaction: transaction,
        is_trial_period: is_trial,
        is_in_intro_offer_period: is_intro_offer,
        // (!expiryCheck ? active : !(Date.now() > Number (expiration_date_ms))) ? renew_id : product_id,
        subscription_id: product_id,
        original_transaction_id: original_transaction_id,
        subscription_state: subscription_state,
      };

      if (!active) {
        subscriptionDetails.cancellation_date_ms = formatMSTimeOrNow(
          latest_receipt.cancellation_date_ms
        );
      }

      console.log('verifyAppleSubscription subscriptionDetails', JSON.stringify(subscriptionDetails))
      resolve(subscriptionDetails);
    } catch (error) {
      console.error("verifyAppleSubscription error", JSON.stringify(error));
      reject(error);
    }
  });
};

const verifyGoogleSubscription = async (
  request: { transaction: ISubscriptionTransaction; userId: string; expiryCheck?: boolean }
) => {
  const { transaction, userId, expiryCheck = false } = request;
  try {
    const { sandbox, transactionReceipt } = transaction;
    const { productId, purchaseToken } =
      JSON.parse(transactionReceipt);

    const packageName = "com.babywise.pregnant.android";

    if (!productId || !purchaseToken) {
      throw new HttpsError(
        "invalid-argument",
        `Missing productId or purchase token in '${transactionReceipt}'`
      );
    }

    const credenitals = await authClient.authorize();
    let subscription;
    let subscriptionReceipt: IInAppSubscription | undefined = undefined;
    let errorType: string | undefined;
    subscription = await playDeveloperApiClient.purchases.subscriptions
      .get({
        packageName: packageName,
        subscriptionId: productId,
        token: purchaseToken,
      })
      .then((response) => {
        return response;
      })
      .catch((error) => {
        const firstError = error?.response?.data?.error?.errors[0];
        errorType = firstError?.reason;
        console.error(
          "playDeveloperApiClient.purchases.subscriptions.get error",
          `${JSON.stringify(errorType)} ${JSON.stringify(firstError)}`
        );
      });

    let subscriptionDetails: ISubscriptionDetails | undefined = undefined;

    if (errorType === "subscriptionPurchaseNoLongerAvailable") {
      await subscriptionCancel({ userId });
      subscriptionReceipt = await admin
        .database()
        .ref("users/" + userId)
        .child("subscription")
        .once("value")
        .then((snap) => {
          return snap.val() as IInAppSubscription;
        });

      if (!subscriptionReceipt) {
        throw new HttpsError(
          "internal",
          `No valid subscription receipt for user id: ${userId}`
        );
      }

      subscriptionDetails = createSubscriptionDetails(
        userId,
        transaction,
        subscriptionReceipt,
        expiryCheck
      );
    } else {
      if (!subscription) {
        throw new HttpsError(
          "not-found",
          `Subscription data not found, using ${JSON.stringify(credenitals)}`
        );
      }

      console.log(
        "google play subscription data",
        JSON.stringify(subscription)
      );

      if (subscription?.status !== 200) {
        console.error(
          "verify google subscription response",
          JSON.stringify(subscription)
        );
        throw new HttpsError(
          "resource-exhausted",
          "Failed to verify subscription, Try again!"
        );
      }

      const output = {
        data: JSON.stringify(subscription.data),
        status: {
          code: subscription.status,
          text: subscription.statusText,
        },
        store: AppPlatform.Google,
      };

      if (!expiryCheck) {
        await saveReciept(userId, transactionReceipt, output, sandbox);
      }

      const isTrial = subscription.data.paymentState === 2 ? "true" : "false";

      subscriptionReceipt = {
        product_id: productId,
        cancellation_date_ms:
          subscription.data.userCancellationTimeMillis ?? undefined,
        expires_date_ms: subscription.data.userCancellationTimeMillis
          ? subscription.data.userCancellationTimeMillis
          : subscription.data.expiryTimeMillis ?? "",
        transaction_id: subscription.data.orderId ?? "",
        is_trial_period: isTrial,
        is_in_intro_offer_period:
          subscription.data.purchaseType === 1 ? "true" : "false",
        is_upgrading: subscription.data.paymentState === 3,
        original_purchase_date_ms: subscription.data.startTimeMillis ?? "",
        purchase_date_ms: subscription.data.startTimeMillis ?? "",
        original_transaction_id: purchaseToken,
      };

      subscriptionDetails = createSubscriptionDetails(
        userId,
        transaction,
        subscriptionReceipt,
        expiryCheck
      );
    }
    console.log('verifyGoogleSubscription subscriptionDetails', JSON.stringify(subscriptionDetails))
    return subscriptionDetails;
  } catch (error) {
    console.error("verify google subscription error", JSON.stringify(error));
    throw error;
  }
};

const verifySubscription = (
  request: { transaction: ISubscriptionTransaction; userId: string; expiryCheck?: boolean }
) => {
  try {
    const { transaction, userId: requestUserId, expiryCheck = false } = request;
    const { platform } = transaction;
    if (platform !== AppPlatform.Apple && platform !== AppPlatform.Google) {
      throw new HttpsError(
        "invalid-argument",
        `Unknown app platform ${platform}`
      );
    }
    console.log("verifySubscription transaction", JSON.stringify(transaction));
    console.log("verifySubscription userId", requestUserId);
    console.log("verifySubscription expiryCheck", expiryCheck);
    console.log("verifySubscription platform", platform);
    if (platform === AppPlatform.Apple)
      return verifyAppleSubscription({ transaction, userId: requestUserId, expiryCheck });
    if (platform === AppPlatform.Google)
      return verifyGoogleSubscription({ transaction, userId: requestUserId, expiryCheck });
  } catch (error) {
    // Logging error for debugging
    console.error("verify subscription", JSON.stringify(error));
  }
  return;
};

const subscriptionAddTokens = (
  userId: string,
  subscriptionId: string,
  isTrial: boolean = false
  // isOffer: boolean = false
): Promise<ITokensByType> => {
  return new Promise(async (resolve, reject) => {
    try {
      console.log(`Add tokens for ${userId} subscription ${subscriptionId}`, subscriptionId.replace(/\./g, "-"))
      const tokenAmount: {
        chatTokenAmount: number;
        videoTokenAmount: number;
        trial: {
          trialChatTokens: number;
          trialVideoTokens: number;
          trialPeriodDays: number;
        };
      } = await admin
        .database()
        .ref("subscriptionOffersV2/" + subscriptionId.replace(/\./g, "-"))
        .once("value")
        .then((subscriptionSnapshot) => {
          const data = subscriptionSnapshot.val();
          return data;
        });

      const availableTokens = await availableTokensByUserId(userId);

      // inital type
      let availableTokenSubscriptionTypeBased = availableTokens;
      let subscriptionType = TokenSubscriptionType.Subscription;
      let { chatTokenAmount, videoTokenAmount } = tokenAmount;
      let tokenOffset: { amount: number; unit: moment.unitOfTime.Base } = {
        amount: 1,
        unit: "months",
      };

      if (isTrial) {
        availableTokenSubscriptionTypeBased = await trialTokensByUserId(userId);
        subscriptionType = TokenSubscriptionType.Trial;
        chatTokenAmount = tokenAmount.trial.trialChatTokens;
        videoTokenAmount = tokenAmount.trial.trialVideoTokens;
        tokenOffset = { amount: tokenAmount.trial.trialPeriodDays || 0, unit: "days" };
      }

      // filter only on subscription tokens
      const availableChatTokenAmount = availableTokens.chatTokens.filter(
        (t) => t.subscription_type === subscriptionType
      ).length;
      const availableVideoTokenAmount = availableTokens.videoTokens.filter(
        (t) => t.subscription_type === subscriptionType
      ).length;

      // add remaining tokens
      const totalChatTokenAmount = chatTokenAmount - availableChatTokenAmount;
      const totalVideoTokenAmount =
        videoTokenAmount - availableVideoTokenAmount;

      if (totalChatTokenAmount > 0) {
        const newChatTokens = await addToken(
          userId,
          subscriptionType,
          TokenType.ChatToken,
          totalChatTokenAmount,
          tokenOffset
        );
        availableTokenSubscriptionTypeBased.chatTokens.push(...newChatTokens);
      }
      if (totalVideoTokenAmount > 0) {
        const newVideoTokens = await addToken(
          userId,
          subscriptionType,
          TokenType.VideoToken,
          totalVideoTokenAmount,
          tokenOffset
        );
        availableTokenSubscriptionTypeBased.videoTokens.push(...newVideoTokens);
      }
      resolve(availableTokenSubscriptionTypeBased);
    } catch (error) {
      reject(error);
    }
  });
};

const updateSubscriptionDataByUserId = (
  request: { subscriptionDetails: ISubscriptionDetails; userId: string }
): Promise<ITokensByType> => {
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      const { subscriptionDetails, userId } = request;
      if (!subscriptionDetails) {
        throw new HttpsError(
          "failed-precondition",
          "No subscription details object"
        );
      }     

      if(!subscriptionDetails.subscription_id) {
        throw new HttpsError(
          "failed-precondition",
          "No subscription id"
        );
      }

      let availableTokens;

      if (!subscriptionDetails.active) {
        console.log(
          `cancellation ${userId}`,
          JSON.stringify(subscriptionDetails)
        );
        availableTokens = await subscriptionCancel({
          userId,
          cancellationDateTime: subscriptionDetails.cancellation_date_ms
        });
      } else {
        // add tokens
        console.log(`renewing ${userId}`, JSON.stringify(subscriptionDetails));
        availableTokens = await subscriptionAddTokens(
          userId,
          subscriptionDetails.subscription_id,
          subscriptionDetails.is_trial_period
        );
      }

      const allAvailableTokens = [
        ...availableTokens.chatTokens,
        ...availableTokens.videoTokens,
      ];

      // if there is no subscription active, check if there is a giftcard active
      if (
        !subscriptionDetails.active &&
        allAvailableTokens.length > 0 &&
        allAvailableTokens.findIndex(
          (x) => x.subscription_type === TokenSubscriptionType.GiftCode
        ) > -1
      ) {
        subscriptionDetails.subscription_state = SubscriptionState.GiftCard;
      }

      // legacy (still in use for now)
      await admin
        .database()
        .ref("users/" + userId)
        .child("subscription")
        .set(subscriptionDetails);

      // subscription db
      await admin
        .database()
        .ref("subscriptions/" + userId)
        .set(subscriptionDetails);

      console.log('availableTokens', JSON.stringify(availableTokens))
      resolve(availableTokens);
    } catch (error) {
      reject(error);
    }
  });
};

const renewSubscriptionDetails = (
  request: { transaction: ISubscriptionTransaction; userId: string }
) => {
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      const { transaction, userId } = request;
      if (!transaction?.transactionReceipt) {
        const errorMessage = `Missing argument property transaction data, user id: ${userId}`;
        console.error(errorMessage, JSON.stringify(transaction));
        throw new HttpsError("invalid-argument", errorMessage);
      }

      // Call verifyRecipt
      const subscriptionDetails = await verifySubscription({ transaction, userId });
      console.log('renewSubscriptionDetails subscriptionDetails', JSON.stringify(subscriptionDetails))

      if (!subscriptionDetails) {
        const errorMessage = `No data for latest receipt info, user id: ${userId}`;
        throw new HttpsError("failed-precondition", errorMessage);
      }

      const availableTokens = await updateSubscriptionDataByUserId({
        subscriptionDetails,
        userId
      });

      console.log('renewSubscriptionDetails availableTokens', JSON.stringify(availableTokens))
      resolve(availableTokens);
    } catch (error) {
      reject(error);
    }
  });
};

const adminUpdateUserSubscriptionData = (
  request: CallableRequest<{ userId: string }>
): Promise<ITokensByType> => {
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      if (!request.auth?.uid) {
        const errorMessage = `User not authorized`;
        console.error(errorMessage, request.auth);
        throw new HttpsError("unauthenticated", errorMessage);
      }
      const adminUserId = request.auth?.uid;
      if (!(await isUserAdmin(adminUserId))) {
        const errorMessage = `User does not have have rigths for this action ${adminUserId}`;
        console.error(errorMessage);
        throw new HttpsError("permission-denied", errorMessage);
      }

      const subscriptionDetails = await admin
        .database()
        .ref("users/" + request.data.userId)
        .child("subscription")
        .once("value")
        .then((snapshot) => {
          return snapshot.val() as ISubscriptionDetails;
        });

      if (!subscriptionDetails?.last_transaction) {
        const errorMessage = `User ${request.data.userId} unable to locate last transaction`;
        console.error(errorMessage, JSON.stringify(subscriptionDetails));
        throw new HttpsError("failed-precondition", errorMessage);
      }

      const tokens = renewSubscriptionDetails({ 
        transaction: subscriptionDetails.last_transaction, 
        userId: request.data.userId 
      });

      resolve(tokens);
    } catch (error) {
      reject(error);
    }
  });
};

const updateUserSubscriptionDataV2 = (
  request: CallableRequest<ISubscriptionTransaction>
): Promise<ITokensByType> => {
  console.log("updateUserSubscriptionData context", JSON.stringify(request.auth));
  console.log("updateUserSubscriptionData data", JSON.stringify(request.data));
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      if (!request.auth?.uid) {
        const errorMessage = `User not authorized`;
        throw new HttpsError("unauthenticated", errorMessage);
      }
      console.log(`updateUserSubscriptionData input data`,JSON.stringify(request.data))
      const userId = request.auth?.uid || "1";
      const result = await renewSubscriptionDetails({ transaction: request.data, userId });      
      checkForInvalidData(result);
      resolve(result);
    } catch (err) {
      const error = err as HttpsError;
      console.error(
        "updateUserSubscriptionData error",
         error.message
      );
      reject(JSON.stringify(error));
    }
  });
};
const updateUserSubscriptionData = (
  request: CallableRequest<ISubscriptionTransaction>
): Promise<ITokensByType> => {
  console.log("updateUserSubscriptionData context", JSON.stringify(request.auth));
  console.log("updateUserSubscriptionData data", JSON.stringify(request.data));
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      if (!request.auth?.uid) {
        const errorMessage = `User not authorized`;
        throw new HttpsError("unauthenticated", errorMessage);
      }
      console.log(`updateUserSubscriptionData input data`,JSON.stringify(request.data))
      const userId = request.auth?.uid || "1";
      const result = await renewSubscriptionDetails({ transaction: request.data, userId });      
      console.log('updateUserSubscriptionData result', JSON.stringify(result));
      checkForInvalidData(result);
      resolve(result);
    } catch (err) {
      const error = err as HttpsError;
      console.error(
        "updateUserSubscriptionData error",
         error.message
      );
      reject(error.toJSON());
    }
  });
};

const subscriptionActive = (
  request: CallableRequest<any>
): Promise<ITokensByType> => {
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      if (!request.auth?.uid) {
        const errorMessage = `User not authorized`;
        throw new HttpsError("unauthenticated", errorMessage);
      }
      const userId = request.auth?.uid;
      const user = await admin
        .database()
        .ref("users/" + userId)
        .once("value")
        .then((snapshot) => {
          return snapshot.val() as IUser;
        });

      const emptyTokens: ITokensByType = {
        chatTokens: [],
        videoTokens: [],
      };

      if (user.isMidwife) {
        resolve(emptyTokens);
      }

      const subscriptionDetails = user.subscription;
      if (!subscriptionDetails) {
        console.warn(`No subscription data on user ${userId}`);
        resolve(emptyTokens);
        return;
      }

      if(!subscriptionDetails.last_transaction) {
        console.warn(`Cannot locate last transaction on user ${userId}`, JSON.stringify(subscriptionDetails));
        resolve(emptyTokens);
        return;
      }

      const tokens = await updateUserSubscriptionData({
        ...request,
        data: subscriptionDetails.last_transaction
      });
      console.log(tokens);
      resolve(tokens);
    } catch (error) {
      console.error(error);
      reject(error);
    }
  });
};

const findUserByOriginalTransactionID = async (
  originalTransactionId: string
) => {
  // looking for subscription belonging to user
  const user = await admin
    .database()
    .ref("subscriptions")
    .orderByChild("original_transaction_id")
    .equalTo(originalTransactionId)
    .once("value")
    .then((userSnapshot) => {
      const _tmpUser = userSnapshot.val();
      const _userId = Object.keys(_tmpUser)[0];
      const _user = {
        id: _userId
      };
      return _user;
    });

  return user?.id;
};

const serverNofication = async (
  req: functions.https.Request,
  res: Response
) => {
  try {
    const serverNotification = req.body as IAppleSubscriptionNofitcation;
    const latest_receipt = getLatestReceipt(
      serverNotification?.unified_receipt?.latest_receipt_info
    );
    const originalTransactionId = latest_receipt.original_transaction_id;
    const is_trial = latest_receipt.is_trial_period?.toLowerCase() === "true";

    if (!originalTransactionId) {
      throw new HttpsError(
        "failed-precondition",
        `missing originalTransactionId: ${JSON.stringify(serverNotification)}`
      );
    }

    const userId = await findUserByOriginalTransactionID(originalTransactionId);

    console.log(
      `User with id ${userId} is ${
        is_trial ? "in trial" : "not in trial"
      } with originalTransactionId ${originalTransactionId}`
    );

    switch (serverNotification?.notification_type) {
      case NotificationType.DID_RENEW:
      case NotificationType.INITIAL_BUY:
      case NotificationType.INTERACTIVE_RENEWAL:
        console.log(
          `Renew Apple Server Nofication for user ${userId}`,
          JSON.stringify(req.body)
        );
        // await subscriptionAddTokens(userId, latest_receipt.product_id, is_trial);
        break;

      case NotificationType.CANCEL:
      case NotificationType.DID_FAIL_TO_RENEW:
      case NotificationType.REFUND:
        console.log(
          `Cancel Apple Server Nofication for user ${userId}`,
          JSON.stringify(req.body)
        );
        // await subscriptionCancel(userId);
        break;

      case NotificationType.DID_CHANGE_RENEWAL_STATUS:
        if (serverNotification.auto_renew_status?.toLowerCase() === "true") {
          console.log(
            `Renew Apple Server Nofication for user ${userId}`,
            JSON.stringify(req.body)
          );
          // await subscriptionAddTokens(userId, latest_receipt.product_id, is_trial);
        } else {
          console.log(
            `Cancel Apple Server Nofication for user ${userId}`,
            JSON.stringify(req.body)
          );
          // await subscriptionCancel(userId);
        }
        break;
      
      case NotificationType.DID_CHANGE_RENEWAL_PREF:
        console.log(
          `Package change Apple Server Nofication for user ${userId}`,
          JSON.stringify(req.body)
        );
        break;
      
      case NotificationType.DID_RECOVER:
        console.log(
          `Recovered renewal Apple Server Nofication for user ${userId}`,
          JSON.stringify(req.body)
        );
        break;

      default:
        console.error(
          "Unknown Apple Server Nofication Subscription event:",
          JSON.stringify(req.body)
        );
        throw new HttpsError(
          "out-of-range",
          `Unknown Apple Server Nofication Subscription event: ${serverNotification.notification_type}`
        );
    }

    res.status(200).send("OK");
  } catch (error) {
    // error
    console.error(JSON.stringify(error));
    res.status(500).send(JSON.stringify(error));
  }
};

const androidServerNotification = async (
  req: functions.https.Request,
  res: Response
) => {
  try {
    console.log('REQUEST ANDROID',req)
    const messageData = req.body?.message?.data;

    if (!messageData) {
      throw new HttpsError(
        "failed-precondition",
        "Missing message data in request body"
      );
    }

    // Decode the Base64 data
    const decodedData = JSON.parse(
      Buffer.from(messageData, "base64").toString("utf-8")
    );

    const { subscriptionNotification } =
      decodedData;

    if (!subscriptionNotification) {
      throw new HttpsError(
        "failed-precondition",
        `Missing subscriptionNotification: ${JSON.stringify(decodedData)}`
      );
    }

    const { notificationType, purchaseToken, subscriptionId } =
      subscriptionNotification;

    if (!purchaseToken || !subscriptionId) {
      throw new HttpsError(
        "failed-precondition",
        `Missing required fields: ${JSON.stringify(subscriptionNotification)}`
      );
    }

    const userId = '';

    console.log(
      `User with ID ${userId} triggered event type ${notificationType} for subscription ID ${subscriptionId}`
    );

    // Handle the notification type
    switch (notificationType) {
      case 1: // SUBSCRIPTION_RECOVERED
        console.log(
          `Subscription recovered from account hold for user ${userId}`
        );
        break;

      case 2: // SUBSCRIPTION_RENEWED
        console.log(`Subscription renewed for user ${userId}`);
        break;

      case 3: // SUBSCRIPTION_CANCELED
        console.log(`Subscription canceled for user ${userId}`);
        break;

      case 4: // SUBSCRIPTION_PURCHASED
        console.log(`New subscription purchased for user ${userId}`);
        break;

      case 5: // SUBSCRIPTION_ON_HOLD
        console.log(`Subscription entered account hold for user ${userId}`);
        break;

      case 6: // SUBSCRIPTION_IN_GRACE_PERIOD
        console.log(`Subscription entered grace period for user ${userId}`);
        break;

      case 7: // SUBSCRIPTION_RESTARTED
        console.log(`Subscription restarted for user ${userId}`);
        break;

      case 8: // SUBSCRIPTION_PRICE_CHANGE_CONFIRMED
        console.log(`Subscription price change confirmed for user ${userId}`);
        break;

      case 9: // SUBSCRIPTION_DEFERRED
        console.log(`Subscription recurrence time extended for user ${userId}`);
        break;

      case 10: // SUBSCRIPTION_PAUSED
        console.log(`Subscription paused for user ${userId}`);
        break;

      case 11: // SUBSCRIPTION_PAUSE_SCHEDULE_CHANGED
        console.log(`Subscription pause schedule changed for user ${userId}`);
        break;

      case 12: // SUBSCRIPTION_REVOKED
        console.log(`Subscription revoked for user ${userId}`);
        break;

      case 13: // SUBSCRIPTION_EXPIRED
        console.log(`Subscription expired for user ${userId}`);
        break;

      case 20: // SUBSCRIPTION_PENDING_PURCHASE_CANCELED
        console.log(
          `Pending subscription purchase canceled for user ${userId}`
        );
        break;

      default:
        console.error(
          "Unknown Android Subscription Notification event:"
          // JSON.stringify(decodedData)
        );
        throw new HttpsError(
          "out-of-range",
          `Unknown Android Subscription Notification event: ${notificationType}`
        );
    }

    res.status(200).send("OK");
  } catch (error) {
    console.error("Error processing Android notification:", error);
    res.status(500).send(JSON.stringify(error));
  }
};

const checkExpirySubscriptionDetailsHandlerV2 = (
  request: CallableRequest<ISubscriptionTransaction>
): Promise<ISubscriptionVerify> => {
  return new Promise<ISubscriptionVerify>(async (resolve, reject) => {
    console.log('checkExpirySubscriptionDetails context', JSON.stringify(request.auth))
    console.log('checkExpirySubscriptionDetails transaction', JSON.stringify(request.data))
    if (!request.auth?.uid) {
      const errorMessage = `User not authorized`;
      throw new HttpsError("unauthenticated", errorMessage);
    }
    console.log(`checkExpirySubscriptionDetails input data`,JSON.stringify(request.data))
    const userId = request.auth?.uid || "1";
    try {
      if (!request.data?.transactionReceipt) {
        const errorMessage = `Missing argument property transaction, user id: ${userId}`;
        console.error(errorMessage, JSON.stringify(request.data));
        throw new HttpsError("invalid-argument", errorMessage);
      }

      // Call verifyRecipt
      const subscriptionDetails = await verifySubscription({ 
        transaction: request.data, 
        userId, 
        expiryCheck: true 
      });
      console.log('checkExpirySubscriptionDetails subscriptionDetails', JSON.stringify(subscriptionDetails))

      if (!subscriptionDetails) {
        throw new HttpsError(
          "failed-precondition",
          "No subscription details object"
        );
      }     

      if(!subscriptionDetails.subscription_id) {
        throw new HttpsError(
          "failed-precondition",
          "No subscription id"
        );
      }

      let availableTokens;

      if (!subscriptionDetails.active) {
        console.log(
          `cancellation ${userId}`,
          JSON.stringify(subscriptionDetails)
        );
        availableTokens = await subscriptionCancel({
          userId,
          cancellationDateTime: subscriptionDetails.cancellation_date_ms,
          expiryCheck: true
        });
      } else {
        // add tokens
        console.log(`renewing ${userId}`, JSON.stringify(subscriptionDetails));
        availableTokens = await subscriptionAddTokens(
          userId,
          subscriptionDetails.subscription_id,
          subscriptionDetails.is_trial_period
        );
      }

      const allAvailableTokens = [
        ...availableTokens.chatTokens,
        ...availableTokens.videoTokens,
      ];

      // if there is no subscription active, check if there is a giftcard active
      if (
        !subscriptionDetails.active &&
        allAvailableTokens.length > 0 &&
        allAvailableTokens.findIndex(
          (x) => x.subscription_type === TokenSubscriptionType.GiftCode
        ) > -1
      ) {
        subscriptionDetails.subscription_state = SubscriptionState.GiftCard;
      }
      // legacy (still in use for now)
      await admin
        .database()
        .ref("users/" + userId)
        .child("subscription")
        .set(subscriptionDetails);

      // subscription db
       await admin
       .database()
       .ref("subscriptions/" + userId)
       .set(subscriptionDetails);

      console.log('availableTokens', JSON.stringify(availableTokens))

      resolve({
        subscriptionData: subscriptionDetails,
        tokens: availableTokens
      });
    } catch (error) {
      reject(error);
    }
  });
};

const checkExpirySubscriptionDetailsHandler = (
  request: CallableRequest<ISubscriptionTransaction>
): Promise<ISubscriptionVerify> => {
  return new Promise<ISubscriptionVerify>(async (resolve, reject) => {
    console.log('checkExpirySubscriptionDetails context', JSON.stringify(request.auth))
    console.log('checkExpirySubscriptionDetails transaction', JSON.stringify(request.data))
    if (!request.auth?.uid) {
      const errorMessage = `User not authorized`;
      throw new HttpsError("unauthenticated", errorMessage);
    }
    console.log(`checkExpirySubscriptionDetails input data`,JSON.stringify(request.data))
    const userId = request.auth?.uid || "1";
    try {
      if (!request.data?.transactionReceipt) {
        const errorMessage = `Missing argument property transaction, user id: ${userId}`;
        console.error(errorMessage, JSON.stringify(request.data));
        throw new HttpsError("invalid-argument", errorMessage);
      }

      // Call verifyRecipt
      const subscriptionDetails = await verifySubscription({ 
        transaction: request.data, 
        userId, 
        expiryCheck: true 
      });
      console.log('checkExpirySubscriptionDetails subscriptionDetails', JSON.stringify(subscriptionDetails))

      if (!subscriptionDetails) {
        throw new HttpsError(
          "failed-precondition",
          "No subscription details object"
        );
      }     

      if(!subscriptionDetails.subscription_id) {
        throw new HttpsError(
          "failed-precondition",
          "No subscription id"
        );
      }

      let availableTokens;

      if (!subscriptionDetails.active) {
        console.log(
          `cancellation ${userId}`,
          JSON.stringify(subscriptionDetails)
        );
        availableTokens = await subscriptionCancel({
          userId,
          cancellationDateTime: subscriptionDetails.cancellation_date_ms,
          expiryCheck: true
        });
      } else {
        // add tokens
        console.log(`renewing ${userId}`, JSON.stringify(subscriptionDetails));
        availableTokens = await subscriptionAddTokens(
          userId,
          subscriptionDetails.subscription_id,
          subscriptionDetails.is_trial_period
        );
      }

      const allAvailableTokens = [
        ...availableTokens.chatTokens,
        ...availableTokens.videoTokens,
      ];

      // if there is no subscription active, check if there is a giftcard active
      if (
        !subscriptionDetails.active &&
        allAvailableTokens.length > 0 &&
        allAvailableTokens.findIndex(
          (x) => x.subscription_type === TokenSubscriptionType.GiftCode
        ) > -1
      ) {
        subscriptionDetails.subscription_state = SubscriptionState.GiftCard;
      }
      // legacy (still in use for now)
      await admin
        .database()
        .ref("users/" + userId)
        .child("subscription")
        .set(subscriptionDetails);

      // subscription db
       await admin
       .database()
       .ref("subscriptions/" + userId)
       .set(subscriptionDetails);

      console.log('availableTokens', JSON.stringify(availableTokens))

      resolve({
        subscriptionData: subscriptionDetails,
        tokens: availableTokens
      });
    } catch (error) {
      reject(error);
    }
  });
};

const logEssentialInfoHandler = (
  request: CallableRequest<any>
): Promise<any> => {
  return new Promise<any>(async (resolve, reject) => {
   
    try {
      console.log('logEssentialInfo context', JSON.stringify(request.auth));
      const currentTime = new Date().toISOString();
      console.log(`Cloud Function is working! Current time: ${currentTime}`);
      resolve({message: `Cloud Function is working! Current time: ${currentTime}`})
    } catch (error) {
      reject(error);
    }
  });
};

// New handler function for subscriptionCancelV2
const subscriptionCancelHandlerV2 = (
  request: CallableRequest<{ cancellationDateTime?: string; expiryCheck?: boolean }>
): Promise<ITokensByType> => {
  return new Promise<ITokensByType>(async (resolve, reject) => {
    console.log('subscriptionCancelV2 context', JSON.stringify(request.auth));
    console.log('subscriptionCancelV2 data', JSON.stringify(request.data));
    if (!request.auth?.uid) {
      const errorMessage = `User not authorized`;
      console.error(errorMessage, request.auth);
      reject(new HttpsError("unauthenticated", errorMessage));
      return;
    }
    const userId = request.auth.uid;
    const { cancellationDateTime, expiryCheck = false } = request.data || {};

    try {
      const result = await subscriptionCancel({
        userId,
        cancellationDateTime,
        expiryCheck,
      });
      resolve(result);
    } catch (error) {
      console.error(
        `subscriptionCancelV2 error for user ${userId}`,
        JSON.stringify(error)
      );
      // Ensure HttpsError is propagated correctly or wrap other errors
      if (error instanceof HttpsError) {
        reject(error);
      } else {
        reject(new HttpsError("internal", "Failed to cancel subscription.", JSON.stringify(error)));
      }
    }
  });
};

export const androidSubscriptionNotification = onRequest(
  { region: settings.functions.region },
  androidServerNotification
);
export const subscriptionNofitication = onRequest(
  { region: settings.functions.region },
  serverNofication
);
export const isSubscriptionActive = onCall(
  { region: settings.functions.region },
  subscriptionActive
);
export const updateSubscriptionData = onCall(
  { region: settings.functions.region },
  updateUserSubscriptionData
);
export const adminUpdateSubscriptionData = onCall(
  { region: settings.functions.region },
  adminUpdateUserSubscriptionData
);
export const checkExpirySubscriptionDetails = onCall(
  { region: settings.functions.region },
  checkExpirySubscriptionDetailsHandler
);

export const checkExpirySubscriptionDetailsV2 = onCall(
  { region: settings.functions.region },
  checkExpirySubscriptionDetailsHandlerV2
);
export const logEssentialInfo = onCall(
  { region: settings.functions.region },
  logEssentialInfoHandler
);

export const updateSubscriptionDataV2 = onCall(
  { region: settings.functions.region },
  updateUserSubscriptionDataV2
);
// Export the new function
export const subscriptionCancelV2 = onCall(
  { region: settings.functions.region },
  subscriptionCancelHandlerV2
);