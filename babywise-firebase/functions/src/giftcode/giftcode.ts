import * as admin from "firebase-admin";
import { addToken } from "../token/token";
import { TokenSubscriptionType, TokenType } from "../token/token.model";
import moment = require("moment");
import { HttpsError, onCall, CallableRequest } from "firebase-functions/v2/https";
import { onValueCreated } from "firebase-functions/v2/database";
import { sendGiftCodeMail } from "../email/email";
import { isUserAdmin } from "../admin/admin";
import * as settings from "../settings.json";

export interface IGiftCode {
  code: string;
  videoTokenAmount: number;
  chatTokenAmount: number;
  codeExpiration?: { amount: number; unit: moment.DurationInputArg2 };
  tokenExpiration?: { amount: number; unit: moment.DurationInputArg2 };
  redeemedTokenIds?: {
    chatTokenIds: string[];
    videoTokenIds: string[];
    redeemDate: string;
  }[];
  maxUsages: number;
  creationDate?: string;
}

export const findCode = async (code: string) => {
  const giftCode: IGiftCode = await admin
    .database()
    .ref(`giftcodes/${code}`)
    .once("value")
    .then((snapshot) => {
      const _giftCode = snapshot.val() as IGiftCode;
      return _giftCode;
    });
  return giftCode;
};

const generateGiftCode = (length: number = 9) => {
  let result = "";
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

export const createNewGiftCode = async (
  videoTokenAmount: number,
  chatTokenAmount: number,
  maxUsages: number = 1,
  codeExpiration:
    | { amount: number; unit: moment.DurationInputArg2 }
    | undefined = undefined,
  tokenExpiration:
    | { amount: number; unit: moment.DurationInputArg2 }
    | undefined = undefined
) => {
  const maxAttempts = 10;
  let code = "";
  let failed = true;
  for (let index = 0; index < maxAttempts; index++) {
    code = generateGiftCode();
    const existingGiftCode = await findCode(code);
    if (code !== "" && !existingGiftCode) {
      failed = false;
      break;
    }
  }

  if (failed) {
    throw new HttpsError(
      "out-of-range",
      `Failed to generate new gift code in ${maxAttempts} attempts`
    );
  }

  const giftCode: IGiftCode = {
    code: code,
    videoTokenAmount: videoTokenAmount,
    chatTokenAmount: chatTokenAmount,
    maxUsages: maxUsages,
    codeExpiration: {
      amount: 24,
      unit: "months" as moment.DurationInputArg2,
    },
  };

  // code exipiration
  if (typeof codeExpiration?.amount === "number" && codeExpiration.amount > 0) {
    codeExpiration.amount = codeExpiration.amount;
  }
  if (
    codeExpiration?.unit === "months" ||
    codeExpiration?.unit === "weeks" ||
    codeExpiration?.unit === "days"
  ) {
    codeExpiration.unit = codeExpiration?.unit;
  }

  if (
    typeof tokenExpiration?.amount === "number" &&
    (tokenExpiration?.unit === "months" ||
      tokenExpiration?.unit === "weeks" ||
      tokenExpiration?.unit === "days")
  ) {
    giftCode.tokenExpiration = tokenExpiration;
  } else if (tokenExpiration) {
    console.error("tokenExpiration data wrongly formattet", tokenExpiration);
  }

  await admin.database().ref(`giftcodes/${code}`).set(giftCode);

  return giftCode;
};

export const generateGiftCodeEmail = async (
  skuid: number,
  fullname: string,
  email: string
) => {
  const giftCode = await admin
    .database()
    .ref(`shop/products/${skuid}`)
    .once("value")
    .then((li) => li.val() as IGiftCode);

  if (!giftCode) {
    throw new HttpsError("not-found", `No matching giftcode ${skuid}`);
  }

  const createdGiftCode = await createNewGiftCode(
    giftCode.videoTokenAmount,
    giftCode.chatTokenAmount,
    giftCode.maxUsages,
    giftCode.codeExpiration,
    giftCode.tokenExpiration
  );
  try {
    await sendGiftCodeMail(email, {
      name: fullname,
      codes: [createdGiftCode],
    });
  } catch (error) {
    throw new HttpsError("internal", `${JSON.stringify(error)}`);
  }
};

export const validateGiftCode = async (codeInput: string) => {
  if (typeof codeInput !== "string") {
    throw new HttpsError(
      "invalid-argument",
      `Giftcode was not a valid string, but ${typeof codeInput}`
    );
  }
  const code = codeInput?.replace(/ /g, "")?.toUpperCase();
  if (!code) {
    throw new HttpsError(
      "invalid-argument",
      `Giftcode '${codeInput}' was invalid`
    );
  }
  const giftCode = await findCode(code);

  if (!giftCode) {
    throw new HttpsError(
      "not-found",
      `Giftcode '${code}' was valid, but does not exist`
    );
  }

  const usagesLeft =
    giftCode.maxUsages - (giftCode.redeemedTokenIds?.length ?? 0);

  if (usagesLeft < 1) {
    throw new HttpsError(
      "out-of-range",
      `Giftcode '${code}' was valid, but max usage ${
        giftCode.maxUsages
      } is exceeded. Totalt usage is ${giftCode.redeemedTokenIds?.length ?? 0}`
    );
  }

  if (
    !giftCode.creationDate ||
    !giftCode.codeExpiration?.amount ||
    !giftCode.codeExpiration?.unit
  ) {
    throw new HttpsError(
      "internal",
      `Giftcode '${code}' was valid, but idenitified giftcode object is malformed.`,
      {
        giftCode: giftCode,
      }
    );
  }

  const expirationMoment = moment(giftCode.creationDate).add(
    giftCode.codeExpiration.amount,
    giftCode.codeExpiration.unit
  );

  if (!expirationMoment.isAfter()) {
    throw new HttpsError(
      "deadline-exceeded",
      `Giftcode '${code}' was valid, but has expired ${expirationMoment.toISOString()}.`
    );
  }

  return giftCode;
};

const verifyGiftCode = async (
  request: CallableRequest<string>
) => {
  let result = undefined;
  try {
    result = await validateGiftCode(request.data);
  } catch (error) {
    console.error(`${JSON.stringify(error)}`);
  }
  return result;
};

const redeemGiftCode = async (
  request: CallableRequest<string>
) => {
  let result = {};

  try {
    if (!request.auth?.uid) {
      throw new HttpsError(
        "unauthenticated",
        "Request had invalid credentials."
      );
    }

    const userId = request.auth.uid;
    const giftCode = await validateGiftCode(request.data);
    const code = request.data.trim().toUpperCase();

    let tokenExpiration:
      | { amount: number; unit: moment.DurationInputArg2 }
      | undefined = undefined;

    if (
      typeof giftCode.tokenExpiration?.amount === "number" &&
      (giftCode.tokenExpiration?.unit === "months" ||
        giftCode.tokenExpiration?.unit === "weeks" ||
        giftCode.tokenExpiration?.unit === "days")
    ) {
      tokenExpiration = giftCode.tokenExpiration;
    }

    const newVideoTokens = await addToken(
      userId,
      TokenSubscriptionType.GiftCode,
      TokenType.VideoToken,
      giftCode.videoTokenAmount ?? 0,
      tokenExpiration
    );

    const newVideoTokenIds = newVideoTokens.map((t) => t.id);

    const newChatTokens = await addToken(
      userId,
      TokenSubscriptionType.GiftCode,
      TokenType.ChatToken,
      giftCode.chatTokenAmount ?? 0,
      tokenExpiration
    );

    const newChatTokenIds = newChatTokens
      .map((t) => t.id)
      .filter((id) => typeof id === "string");

    result = {
      chatTokenIds: newChatTokenIds,
      videoTokenIds: newVideoTokenIds,
      redeemDate: moment().toISOString(),
    };

    // update giftcode
    await admin
      .database()
      .ref(`giftcodes/${code}`)
      .update({
        redeemedTokenIds: [...(giftCode.redeemedTokenIds || []), result],
      });
  } catch (error) {
    console.error(`${JSON.stringify(error)}`);
  }
  return result;
};

const giftcodeCreated = async (event: { data: admin.database.DataSnapshot }) => {
  if (settings.functions.disableTriggers) return;
  const originalGiftCode = event.data.val() as IGiftCode;
  const updatedGiftcode = originalGiftCode;

  if (originalGiftCode && !originalGiftCode.creationDate) {
    updatedGiftcode.creationDate = moment().toISOString();
    const ref = event.data.ref;
    const key = event.data.key;
    if (ref && key) {
      return ref.parent?.child(key).set(updatedGiftcode);
    }
  }

  return;
};

const sendGiftCode = async (
  request: CallableRequest<{ skuid: number; fullname: string; email: string; code?: string }>
) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Request had invalid credentials.");
  }

  const userId = request.auth.uid;
  if (!isUserAdmin(userId)) {
    throw new HttpsError("permission-denied", "Not administrator");
  }

  const { skuid, fullname, email, code } = request.data;

  if (!skuid || !fullname || !email) {
    throw new HttpsError(
      "invalid-argument",
      `Missing argument, got ${JSON.stringify(request.data)}`
    );
  }

  if (code) {
    console.warn("choosing a code is not yet implemented", code);
  }

  await generateGiftCodeEmail(skuid, fullname, email);
};

export const giftcodeCreatedTrigger = onValueCreated("/giftcodes/{code}", giftcodeCreated);

export const verifyGiftCodeFunction = onCall(
  { region: settings.functions.region },
  verifyGiftCode
);

export const useGiftCodeFunction = onCall(
  { region: settings.functions.region },
  redeemGiftCode
);

export const sendGiftCodeFunction = onCall(
  { region: settings.functions.region },
  sendGiftCode
);
