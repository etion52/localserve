export interface PaymentIntentInput {
  bookingId: string;
  amount: number; // Total amount in INR/USD
  customerEmail: string;
}

export interface PaymentIntentResult {
  success: boolean;
  gatewayName: "MOCK" | "RAZORPAY" | "STRIPE";
  gatewayTxnId: string;
  status: "HELD_IN_ESCROW" | "PAID" | "FAILED";
}

export interface PaymentGatewayAdapter {
  createAndConfirmPayment(input: PaymentIntentInput): Promise<PaymentIntentResult>;
  refundPayment(gatewayTxnId: string, amount: number): Promise<boolean>;
}
