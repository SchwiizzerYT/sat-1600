import crypto from "crypto";

export function isClickTestMode(): boolean {
  // Test mode can NEVER be enabled in production
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  return process.env.CLICK_TEST_MODE === "true";
}

export function getClickConfig() {
  return {
    serviceId: process.env.CLICK_SERVICE_ID || "",
    merchantId: process.env.CLICK_MERCHANT_ID || "",
    secretKey: process.env.CLICK_SECRET_KEY || "",
  };
}

/**
 * Click SHOP API MD5 signature verification (docs.click.uz):
 * Prepare (action = 0):
 *   md5(click_trans_id + service_id + secret_key + merchant_trans_id + amount + action + sign_time)
 * Complete (action = 1):
 *   md5(click_trans_id + service_id + secret_key + merchant_trans_id + merchant_prepare_id + amount + action + sign_time)
 */
export function verifyClickSignature(params: {
  clickTransId: string;
  serviceId: string;
  merchantTransId: string;
  merchantPrepareId?: string;
  amount: string;
  action: string;
  signTime: string;
  signString: string;
}): boolean {
  const { secretKey } = getClickConfig();
  if (!secretKey) return false;

  const raw =
    params.action === "1"
      ? `${params.clickTransId}${params.serviceId}${secretKey}${params.merchantTransId}${params.merchantPrepareId ?? ""}${params.amount}${params.action}${params.signTime}`
      : `${params.clickTransId}${params.serviceId}${secretKey}${params.merchantTransId}${params.amount}${params.action}${params.signTime}`;

  const expected = crypto.createHash("md5").update(raw).digest("hex");
  return expected.toLowerCase() === params.signString.toLowerCase();
}
