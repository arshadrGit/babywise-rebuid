export interface IChatHistoryUser {
  id?: string;
  isMidwife: boolean;
  name: string;
  photoUrl?: string;
  surname?: string;
}

export interface IChatHistory {
  id?: string;
  is_active: boolean;
  mid: string;
  msg?: IChatMessage;
  status: string;
  title: string;
  uid: string;
  users: Array<IChatHistoryUser>;
  fromAdmin?: boolean;
}

export interface IChatMessage {
  ct: number;
  id?: string;
  sid: string;
  txt?: string;
  msg?: string;
}