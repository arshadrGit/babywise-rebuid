export interface WeightCurveInterface {
    date: string;
    weight: number;
}
export interface ChildInterface {
    name: string;
    dob: string;
    gender: string;
    weight_curves?: WeightCurveInterface[];
}

export interface UserInterface {
    name: string;
    surname: string;
    description: string;
    photoUrl: string;
    isSubscribe: boolean;
    isMidwife: boolean;
    email: string;
    id: string;
    status: Status;
    utcOffset: string;
    specId: string;
    children?: ChildInterface[];
    subscription?: any;
}

export const emptyUser: UserInterface = {
    name: '',
    surname: '',
    description: '',
    photoUrl: '',
    isMidwife: false,
    isSubscribe: false,
    email: '',
    id: '',
    status: 'Online',
    utcOffset: '0',
    specId: ''
};

export type Status = 'Online' | 'Offline';
