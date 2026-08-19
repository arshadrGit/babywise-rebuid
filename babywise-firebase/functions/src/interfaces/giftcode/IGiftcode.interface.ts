export interface IGiftCode {
    code: string;
    videoTokenAmount: number;
    chatTokenAmount: number;
    codeExpiration?: string;
    tokenExpiration?: { amount: number; unit: moment.DurationInputArg2 };
    redeemedTokenIds?: {
      chatTokenIds: string[];
      videoTokenIds: string[];
      redeemDate: string;
    }[];
    maxUsages: number;
    creationDate?: string;
  }