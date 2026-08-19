import { ChatInterface } from './Chat';
export interface ChatUser {
    name: string;
    surname: string;
    photoUrl: string;
    isMidwife: boolean;
    id: string;
}
export interface ChatHistory {
    id?: string | null | undefined;
    title: string;
    is_active: boolean;
    status: string;
    msg?: ChatInterface | undefined;
    uid?: string;
    mid?: string;
    users: ChatUser[];
}
