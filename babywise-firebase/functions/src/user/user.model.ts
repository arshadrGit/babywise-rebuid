import { ISubscriptionDetails } from "../subscriptions/subscription.models";

export interface IUser {
  apnToken?: string;
  description?: string;
  email: string;
  id: string;
  isMidwife: boolean;
  name: string;
  photoUrl?: string;
  specId?: string;
  status?: string;
  surname?: string;
  token?: string;
  utcOffset: number;
  subscription?: ISubscriptionDetails;
}
