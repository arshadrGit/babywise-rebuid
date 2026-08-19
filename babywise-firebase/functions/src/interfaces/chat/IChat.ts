import { IChatMessage } from './IChatMessage';
import { IChatUser } from './IChatUser';

export interface IChat {
    id: string,
    is_active: boolean,
    mid: string,
    msg: IChatMessage,
    status: string,
    title: string,
    uid: string,
    users: Array<IChatUser>
}