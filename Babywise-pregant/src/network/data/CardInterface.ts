export interface CardInterface {
    cardNumber: string;
    exMonth: string;
    exYear: string;
    cvc: string;
}

export const emptyCard = {
    cardNumber: '',
    exMonth: '',
    exYear: '',
    cvc: ''
};
