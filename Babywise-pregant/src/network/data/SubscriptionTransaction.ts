export enum AppPlatform {
    Apple = 'apple',
    Google = 'google'
}

export interface SubscriptionTransaction {
    transactionId: string | undefined;
    transactionDate: number;
    transactionReceipt: string;
    productId: string;
    sandbox: boolean;
    platform: AppPlatform;
}
