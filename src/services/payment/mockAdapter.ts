import {
  PaymentGatewayAdapter,
  PaymentIntentInput,
  PaymentIntentResult,
} from "./types";

export class MockPaymentAdapter implements PaymentGatewayAdapter {
  async createAndConfirmPayment(
    input: PaymentIntentInput
  ): Promise<PaymentIntentResult> {
    // Simulates a real payment gateway response with a unique transaction ID
    const mockTxnId = `mock_txn_${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 8)}`;

    return {
      success: true,
      gatewayName: "MOCK",
      gatewayTxnId: mockTxnId,
      // Money is held safely until the doorstep job OTP is verified!
      status: "HELD_IN_ESCROW",
    };
  }

  async refundPayment(gatewayTxnId: string, amount: number): Promise<boolean> {
    console.log(`[MockGateway] Refunded ₹${amount} for txn: ${gatewayTxnId}`);
    return true;
  }
}
