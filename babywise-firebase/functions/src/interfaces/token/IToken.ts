export enum TokenType {
    VideoToken = 1,
    ChatToken
}

export interface IToken {
    userId: string,
    tokenType: TokenType
}

export interface ITokenExpiration {
    amount: number;
    unit: moment.DurationInputArg2;
}