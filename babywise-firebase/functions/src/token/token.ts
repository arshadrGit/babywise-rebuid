import * as admin from "firebase-admin";
import * as moment from "moment";
import * as time from "../util/time";
import {
  Token,
  TokenType,
  TokenSubscriptionType,
  ITokensByType,
} from "./token.model";
import { HttpsError, onCall, CallableRequest } from "firebase-functions/v2/https";
import * as settings from "../settings.json";
import { checkForInvalidData } from "../util/utils";

const seperateTokensIntoType = (tokens: Token[]): ITokensByType => {
  return {
    chatTokens: tokens.filter((t) => t.tokenType === TokenType.ChatToken),
    videoTokens: tokens.filter((t) => t.tokenType === TokenType.VideoToken),
  };
};

const getAllUserTokensByUserId = (userId: string): Promise<Array<Token>> => {
  return new Promise(async (resolve, reject) => {
    try {
      const userTokens = await admin
        .database()
        .ref("tokens")
        .orderByChild("userId")
        .equalTo(userId)
        .once("value")
        .then((tokensSnapshot) => {
          const data = tokensSnapshot.val();
          let arrayResult: any[] = [];

          if (data) {
            arrayResult = Object.keys(data).map((key) => {
              const tempToken: Token = data[key];
              tempToken.id = key;
              return tempToken;
            });
          }
          return arrayResult;
        });
      resolve(userTokens);
    } catch (error) {
      reject(error);
    }
  });
};

export const availableTokensByUserId = async (
  userId: string
): Promise<ITokensByType> => {
  return new Promise(async (resolve, reject) => {
    try {
      const userTokens = await getAllUserTokensByUserId(userId);
      const availableUserTokens = userTokens.filter(
        (t) =>
          !t.consumed_datetime &&
          t.expiration_datetime &&
          moment(t.expiration_datetime).isAfter()
      );

      const tokensByTypeObject = seperateTokensIntoType(availableUserTokens);

      resolve(tokensByTypeObject);
    } catch (error) {
      reject(error);
    }
  });
};

export const trialTokensByUserId = (userId: string): Promise<ITokensByType> => {
  return new Promise(async (resolve, reject) => {
    try {
      const userTokens = await getAllUserTokensByUserId(userId);

      const trialTokens = userTokens.filter(
        (t) => t.subscription_type === TokenSubscriptionType.Trial
      );

      const tokensByTypeObject = seperateTokensIntoType(trialTokens);

      resolve(tokensByTypeObject);
    } catch (error) {
      reject(error);
    }
  });
};

export const availableChatTokensByUserId = (
  userId: string
): Promise<Token[]> => {
  return new Promise<Token[]>(async (resolve, reject) => {
    try {
      const tokens = await availableTokensByUserId(userId);
      resolve(tokens.chatTokens);
    } catch (error) {
      reject(error);
    }
  });
};

export const availableChatTokens = async (
  request: CallableRequest<any>
) => {
  if (request.auth?.uid) {
    return availableChatTokensByUserId(request.auth?.uid);
  }
  return null;
};

export const availableVideoTokensByUserId = (
  userId: string
): Promise<Token[]> => {
  return new Promise<Token[]>(async (resolve, reject) => {
    try {
      const tokens = await availableTokensByUserId(userId);
      resolve(tokens.videoTokens);
    } catch (error) {
      reject(error);
    }
  });
};

export const availableVideoTokens = async (
  request: CallableRequest<any>
): Promise<Token[]> => {
  return new Promise<Token[]>(async (resolve, reject) => {
    try {
      if (!request.auth?.uid) {
        throw new HttpsError("unauthenticated", "Not authorized");
      }
      const videoTokens = await availableVideoTokensByUserId(request.auth.uid);
      resolve(videoTokens);
    } catch (error) {
      reject(error);
    }
  });
};

export const getAvailableTokens = async (
  request: CallableRequest<any>
): Promise<ITokensByType> => {
  return new Promise<ITokensByType>(async (resolve, reject) => {
    try {
      if (!request.auth?.uid) {
        throw new HttpsError("unauthenticated", "Not authorized");
      }
      const tokens = await availableTokensByUserId(request.auth?.uid);
      resolve(tokens);
    } catch (error) {
      reject(error);
    }
  });
};

export const addToken = (
  userId: string,
  subscriptionType: TokenSubscriptionType = TokenSubscriptionType.Admin,
  tokenType: TokenType = TokenType.VideoToken,
  amount: number = 1,
  offset: { amount: number; unit: moment.DurationInputArg2 } = {
    amount: 1,
    unit: "months",
  }
): Promise<Token[]> => {
  return new Promise(async (resolve, reject) => {
    try {
      const tokenList: Token[] = [];
      console.log(`Adding ${amount} tokes`, JSON.stringify(offset));
      for (let index = 0; index < amount; index++) {
        const tokenCreationMoment = moment().utcOffset(time.DEFAULT_UTC_OFFSET);
        const tokenExpirationMoment = moment()
          .add(offset.amount, offset.unit)
          .utcOffset(time.DEFAULT_UTC_OFFSET);

        const differenceInDays = tokenExpirationMoment.diff(
          tokenCreationMoment,
          "days"
        );

        if (differenceInDays < 1) {
          console.warn(
            "No difference in create_datetime and expiration_datetime",
            `${tokenCreationMoment.toString()} < ${tokenExpirationMoment.toString()} = ${differenceInDays}`
          );
          continue;
        }

        const token: Token = {
          subscription_type: subscriptionType,
          create_datetime: tokenCreationMoment.toISOString(),
          expiration_datetime: tokenExpirationMoment.toISOString(),
          tokenType: tokenType,
          userId: userId,
        };

        if (!checkForInvalidData(token)) {
          const tokenRef = await admin.database().ref("tokens").push(token);

          if (tokenRef.key) {
            token.id = tokenRef.key;
            tokenList.push(token);
          }
        }
      }

      resolve(tokenList);
    } catch (error) {
      reject(error);
    }
  });
};

export const addVideoTokenByUserId = async (userId: string) => {
  const tokenRefId = await addToken(
    userId,
    TokenSubscriptionType.Admin,
    TokenType.VideoToken
  );
  return tokenRefId;
};

export const addVideoToken = async (
  request: CallableRequest<any>
) => {
  if (request.auth?.uid) {
    return addVideoTokenByUserId(request.auth?.uid);
  }
  return null;
};

export const addChatTokenByUserId = async (userId: string) => {
  const tokenRefId = await addToken(
    userId,
    TokenSubscriptionType.Admin,
    TokenType.ChatToken
  );
  return tokenRefId;
};

export const addChatToken = async (
  request: CallableRequest<any>
) => {
  if (request.auth?.uid) {
    return addChatTokenByUserId(request.auth?.uid);
  }
  return null;
};

const getFirstTokenByType = (
  userId: string,
  tokenType: TokenType,
  subscriptionType: TokenSubscriptionType | undefined = undefined
) => {
  return new Promise<Token>(async (resolve, reject) => {
    try {
      const tokens = await availableTokensByUserId(userId);
      let specificTokens =
        tokenType === TokenType.VideoToken
          ? tokens.videoTokens
          : tokens.chatTokens;

      // check for trial tokens before anything else
      // unless specific type is specificed
      let subscriptionTypeTokens = specificTokens.filter(
        (t) => t.subscription_type === TokenSubscriptionType.Trial
      );

      // if no trial tokens find the specified subscription type
      if (subscriptionType && subscriptionTypeTokens.length > 0) {
        subscriptionTypeTokens = specificTokens.filter(
          (t) => t.subscription_type === subscriptionType
        );
      }

      // otherwise use first available token
      if (subscriptionTypeTokens.length > 0) {
        specificTokens = subscriptionTypeTokens;
      }

      // take the first available token
      const specificToken = specificTokens[0];
      if (!specificToken) {
        throw new HttpsError(
          "resource-exhausted",
          `no available ${
            tokenType === TokenType.VideoToken ? "video" : "chat"
          } tokens for user ${userId}`
        );
      }

      resolve(specificToken);
    } catch (error) {
      console.error(error);
      reject(error);
    }
  });
};

export const consumeTokenByUserId = (
  userId: string,
  tokenId: string = "",
  tokenType: TokenType | undefined,
  subscriptionType: TokenSubscriptionType | undefined = undefined
): Promise<string> => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!userId) {
        throw new HttpsError("invalid-argument", "Missing user id");
      }
      let foundTokenId = "";

      if (tokenType) {
        const token = await getFirstTokenByType(
          userId,
          tokenType === TokenType.VideoToken
            ? TokenType.VideoToken
            : TokenType.ChatToken,
          subscriptionType
        );
        foundTokenId = token.id || "";
      } else if (tokenId && tokenId.length > 0) {
        const tempToken = await admin
          .database()
          .ref(`tokens/${userId}`)
          .child(tokenId)
          .once("value")
          .then((tokenSnapshot) => {
            return tokenSnapshot.exists();
          });
        if (!tempToken) {
          throw new HttpsError(
            "not-found",
            `Unable to find token with id ${tokenId} for user with id ${userId}`
          );
        }
        foundTokenId = tokenId;
      } else {
        throw new HttpsError(
          "internal",
          "Unable to determine data type for token identifier. Should be TokenType or Token Id."
        );
      }

      await admin.database().ref(`tokens/${foundTokenId}`).update({
        consumed_datetime: moment().toISOString(),
      });

      resolve(foundTokenId);
    } catch (error) {
      console.error(error);
      reject(error);
    }
  });
};

const consumeToken = async (
  request: CallableRequest<string | number>
) => {
  return new Promise(async (resolve, reject) => {
    try {
      if (!request.auth?.uid) {
        throw new HttpsError("unauthenticated", "Not authorized");
      }
      let Id = "";
      let tokenType;
      if (typeof request.data === "number") {
        tokenType =
          request.data === TokenType.VideoToken
            ? TokenType.VideoToken
            : TokenType.ChatToken;
      } else if (typeof request.data === "string") {
        Id = request.data;
      } else {
        throw new HttpsError(
          "internal",
          "Cannot determine data type for token identifier. Should be TokenType or Token Id."
        );
      }

      const tokenId = await consumeTokenByUserId(
        request.auth.uid,
        Id,
        tokenType,
        undefined
      );
      resolve(tokenId);
    } catch (error) {
      reject(error);
    }
  });
};

export const cleanTokens = async () => {
  const tokens = await admin
    .database()
    .ref("tokens")
    .orderByChild("expiration_datetime")
    .once("value")
    .then((tokensSnapshot) => {
      const data = tokensSnapshot.val();
      let arrayResult: any[] = [];
      
      console.log("Clean tokens", data.length)
      if (data) {
        arrayResult = Object.keys(data)
          .map((key) => {
            const tempToken: Token = data[key];
            tempToken.id = key;
            return tempToken;
          })
          .filter((t) => {
            return t.expiration_datetime || moment().isAfter(t.expiration_datetime);
          });
      }
      return arrayResult;
    });
    console.log("Clean tokens", tokens.length)
};

const addChatTokenByUserIDHandler = async (request: CallableRequest<any>) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Not authorized");
  }
  return addChatTokenByUserId(request.auth.uid);
};

const addVideoTokenByUserIDHandler = async (request: CallableRequest<any>) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Not authorized");
  }
  return addVideoTokenByUserId(request.auth.uid);
};

const availableTokensByUserIDHandler = async (request: CallableRequest<any>) => {
  if (!request.auth?.uid) {
    throw new HttpsError("unauthenticated", "Not authorized");
  }
  return availableTokensByUserId(request.auth.uid);
};

exports.addChatTokenByUserID = onCall(
  { region: settings.functions.region },
  addChatTokenByUserIDHandler
);
exports.addVideoTokenByUserID = onCall(
  { region: settings.functions.region },
  addVideoTokenByUserIDHandler
);
exports.availableTokensByUserID = onCall(
  { region: settings.functions.region },
  availableTokensByUserIDHandler
);
exports.availableTokens = onCall(
  { region: settings.functions.region },
  getAvailableTokens
);
exports.consumeToken = onCall(
  { region: settings.functions.region },
  consumeToken
);
