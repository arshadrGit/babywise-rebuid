export enum TokenType {
    VideoToken = 1,
    ChatToken
}

export class Token {
    constructor(public userId: string, public tokenType: TokenType) {}

    public consumeToken = (tokenId: string) => {
        return;
    };
}