// @ts-ignore
import Stripe from 'react-native-stripe-api'
import {CardInterface} from '../network/data/CardInterface'
import {UserInterface} from '../network/data/UserInterface'

const apiKey = 'pk_live_A7BvF1N3gTMdqKENn3V574gy' // 'pk_test_xbYwqrX9cFWpmC2XnBg0aj7O'
const client = new Stripe(apiKey)


export async function createToken(cardInfo: CardInterface) {
    return await client.createToken({
        number: cardInfo.cardNumber,
        exp_month: cardInfo.exMonth,
        exp_year: cardInfo.exYear,
        cvc: cardInfo.cvc
    })
}

export async function createCustomer(cardTokenId: string, user: UserInterface) {
    return await client.createCustomer(cardTokenId, user.email, user.id, user.name, user.surname)
}

export async function createCharge(countDollards: number, stripeId: string, description: string) {
    return await client.createCharge(countDollards * 100, stripeId, description, 'USD')
}