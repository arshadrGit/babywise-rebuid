import { ITokenExpiration } from '../token/IToken';

export interface IProduct {
  id: number;
  chatTokenAmount: number;
  maxUsage: number;
  tokenExpiration: ITokenExpiration;
  videoTokenAmount: number;
}
