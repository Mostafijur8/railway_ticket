type SslCommerzValidation = {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string | number;
  currency_type?: string;
  currency?: string;
};

export function isExpectedSslCommerzGatewayUrl(value: string, mode: 'sandbox' | 'live'): boolean {
  try {
    const url = new URL(value);
    const expectedHost = mode === 'live' ? 'securepay.sslcommerz.com' : 'sandbox.sslcommerz.com';
    return url.protocol === 'https:'
      && url.hostname === expectedHost
      && !url.port
      && !url.username
      && !url.password;
  } catch {
    return false;
  }
}

export function matchesSslCommerzPayment(
  validation: SslCommerzValidation,
  expected: { transactionReference: string; validationId: string; amount: number; currency: string },
): boolean {
  const validStatus = validation.status === 'VALID' || validation.status === 'VALIDATED';
  const amountMatches = Number.isFinite(Number(validation.amount))
    && Number(validation.amount) === expected.amount;
  return validStatus
    && amountMatches
    && (validation.currency_type ?? validation.currency) === expected.currency
    && validation.tran_id === expected.transactionReference
    && validation.val_id === expected.validationId;
}
