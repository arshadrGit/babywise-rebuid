export interface ITokensByType {
  chatTokens: Token[];
  videoTokens: Token[];
}

export enum TokenType {
  VideoToken = 1,
  ChatToken,
}

export enum TokenSubscriptionType {
  Admin = "admin",
  Subscription = "subscription",
  Purchase = "purchase",
  GiftCode = "giftcode",
  Trial = "trial",
}

export interface Token {
  id?: string;
  create_datetime: string;
  expiration_datetime?: string;
  consumed_datetime?: string;
  purchase_datetime?: string;
  start_datetime?: string;
  subscription_type: TokenSubscriptionType;
  tokenType: TokenType;
  userId: string;
}
