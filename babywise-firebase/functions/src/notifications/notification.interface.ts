export interface INotification {
    userId: string;
    title: string;
    message: string;
    createTimestamp: number;
    sendTimestamp?: number;
}