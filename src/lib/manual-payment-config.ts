export type ManualPaymentConfig = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  whatsappNumber: string;
};

export function getManualPaymentConfig(
  environment: Record<string, string | undefined> = process.env,
): ManualPaymentConfig | null {
  const bankName = environment.MANUAL_PAYMENT_BANK_NAME?.trim();
  const accountName = environment.MANUAL_PAYMENT_ACCOUNT_NAME?.trim();
  const accountNumber = environment.MANUAL_PAYMENT_ACCOUNT_NUMBER?.trim();
  const whatsappNumber = environment.MANUAL_PAYMENT_WHATSAPP_NUMBER?.trim();
  const digitsOnlyPhone = whatsappNumber?.replace(/\D/g, "");

  if (
    !bankName ||
    !accountName ||
    !accountNumber ||
    !/^\d{8,20}$/.test(accountNumber.replace(/\s/g, "")) ||
    !digitsOnlyPhone ||
    !/^[1-9]\d{7,14}$/.test(digitsOnlyPhone)
  ) {
    return null;
  }

  return {
    bankName,
    accountName,
    accountNumber: accountNumber.replace(/\s/g, ""),
    whatsappNumber: digitsOnlyPhone,
  };
}
