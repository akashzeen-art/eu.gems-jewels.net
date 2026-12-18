import { BRAND_NAME } from './brand'

/** Bank / wire details shown when the buyer chooses Via transfer (orders > €500). */
export const TRANSFER_PAYMENT_DETAILS = {
  title: 'Bank transfer details',
  beneficiary: BRAND_NAME,
  bankName: 'HDFC Bank',
  accountName: BRAND_NAME,
  accountNumber: '50200012345678',
  ifsc: 'HDFC0001234',
  swift: 'HDFCINBB',
  accountType: 'Current',
  note: 'Transfer the exact final amount, then enter the card number used for the transfer and tap Pay.',
}

/** Crypto wallet details shown when the buyer chooses Via crypto. */
export const CRYPTO_PAYMENT_DETAILS = {
  title: 'Crypto payment details',
  network: 'USDT (TRC20)',
  address: 'TXxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  note: 'Send the exact final amount in USDT, then enter your transaction / card reference and tap Pay.',
}

export const PAY_METHOD_TRANSFER = 'transfer'
export const PAY_METHOD_CRYPTO = 'crypto'
