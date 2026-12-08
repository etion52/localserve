import { MockPaymentAdapter } from "./mockAdapter";
import { PaymentGatewayAdapter } from "./types";

// Later, swap this single line to `new RazorpayAdapter()` or `new StripeAdapter()`!
export const paymentGateway: PaymentGatewayAdapter = new MockPaymentAdapter();

export function calculateCommissionSplit(grossAmount: number) {
  const platformFeeRate = 0.15; // 15% platform commission
  const platformFee = Number((grossAmount * platformFeeRate).toFixed(2));
  const providerShare = Number((grossAmount - platformFee).toFixed(2));

  return {
    grossAmount,
    platformFee,
    providerShare,
  };
}
