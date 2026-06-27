import type { Connector, FetchContext } from "./types";
import { env } from "./types";
import { SEED_PAYOUTS } from "../seed";
import type { MetricRecord, Payout } from "../types";

// ---------------------------------------------------------------------------
// PayPal / CashApp — paying property managers.
//
// PayPal Payouts API: https://developer.paypal.com/docs/api/payments.payouts-batch/v1/
//   Auth:  OAuth2 -> POST https://api-m.paypal.com/v1/oauth2/token
//   Send:  POST /v1/payments/payouts            (batch payout to managers)
//   Read:  GET  /v1/payments/payouts/{batch_id} (status of a payout)
//
// CashApp has no general-purpose business payouts API; managers paid via CashApp
// are tracked here as manual records (method: "cashapp") until reconciled.
//
// To go live: set PAYPAL_CLIENT_ID + PAYPAL_CLIENT_SECRET and implement the
// fetch/send below. This connector contributes payouts, not metric records.
// ---------------------------------------------------------------------------

export const paypalConnector: Connector = {
  id: "paypal",
  label: "PayPal / CashApp (payouts)",

  isConfigured() {
    return Boolean(env("PAYPAL_CLIENT_ID") && env("PAYPAL_CLIENT_SECRET"));
  },

  // Payment sources contribute no property metrics.
  async fetchMetrics(): Promise<MetricRecord[]> {
    return [];
  },

  async fetchPayouts(ctx: FetchContext): Promise<Payout[]> {
    if (this.isConfigured()) {
      return fetchLivePayouts(ctx);
    }
    return SEED_PAYOUTS;
  },
};

async function fetchLivePayouts(ctx: FetchContext): Promise<Payout[]> {
  // TODO: list recent PayPal payout batches for the period and map each item to
  // a Payout{ managerName, amount, status, method: "paypal" }. Merge in any
  // manually-tracked CashApp payments.
  void ctx;
  throw new Error(
    "PayPal live fetch not implemented yet. Set PayPal credentials and implement fetchLivePayouts().",
  );
}

/**
 * Send a payout to a manager. Wired to the UI "Pay" button via /api/payouts.
 * Live path requires PayPal credentials; otherwise it records a pending payout.
 */
export async function sendPayout(
  input: Omit<Payout, "id" | "status" | "createdAt"> & { createdAt: string },
): Promise<Payout> {
  // TODO (live): POST /v1/payments/payouts with a sender_batch_header and one
  // item, then return the resulting batch status.
  return {
    ...input,
    id: `payout-${input.propertyId ?? "manual"}-${input.period}-${input.method}`,
    status: "pending",
  };
}
