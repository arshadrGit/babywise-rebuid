
export interface PaymentSourceInterface {
    brand: BrandType
    country: string
    customer: string
    cvc_check: string
    exp_month: number
    exp_year: number
    fingerprint: string
    funding: string
    id: string
    last4: string
    object: string
}

export const emptySource = {
    brand: 'Visa',
    country: '',
    customer: '',
    cvc_check: '',
    exp_month: 0,
    exp_year: 0,
    fingerprint: '',
    funding: '',
    id: '',
    last4: '',
    object: ''
}

export type BrandType = 'Visa' | 'MasterCard'