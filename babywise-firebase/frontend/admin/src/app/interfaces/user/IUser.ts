import { ISubscriptionDetails } from '../subscription/subscription.interface';

export interface IUserData {
  id: string;
  name: string;
  surname: string;
  email: string;
  description: string;
  apnToken: string;
  isMidwife: boolean;
  photoUrl: string;
  specId: string;
  subscription: ISubscriptionDetails;
  status: 'Online' | 'Offline';
  token: string;
  utcOffset: number;
}
