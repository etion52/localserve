import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { paymentGateway, calculateCommissionSplit } from "@/services/payment";

function generateOtp() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function POST(req: Request) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json(
        { error: "Please log in to book a service." },
        { status: 401 }
      );
    }

    const { serviceId, scheduledDate, timeSlot, serviceAddress, customerNotes, paymentMethod } =
      await req.json();

    if (!serviceId || !scheduledDate || !timeSlot || !serviceAddress) {
      return NextResponse.json(
        { error: "Please fill in all required booking fields." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: { provider: true },
    });

    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }

    if (service.provider.userId === user.id) {
      return NextResponse.json(
        { error: "You cannot book your own service." },
        { status: 400 }
      );
    }

    const grossAmount = Number(service.basePrice);
    const { platformFee, providerShare } = calculateCommissionSplit(grossAmount);

    // Create Booking with Doorstep Verification OTPs
    const booking = await prisma.booking.create({
      data: {
        customerId: user.id,
        providerId: service.providerId,
        serviceId: service.id,
        scheduledDate: new Date(scheduledDate),
        timeSlot,
        serviceAddress,
        customerNotes: customerNotes || null,
        startOtp: generateOtp(),
        endOtp: generateOtp(),
        totalAmount: grossAmount,
      },
    });

    // Process via our Future-Ready Payment Adapter
    let gatewayName: string | null = null;
    let gatewayTxnId: string | null = null;
    let paymentStatus: "PENDING" | "HELD_IN_ESCROW" = "PENDING";

    if (paymentMethod === "MOCK_ONLINE") {
      const paymentResult = await paymentGateway.createAndConfirmPayment({
        bookingId: booking.id,
        amount: grossAmount,
        customerEmail: user.email,
      });
      gatewayName = paymentResult.gatewayName;
      gatewayTxnId = paymentResult.gatewayTxnId;
      paymentStatus = "HELD_IN_ESCROW";

      // Add 85% share to Provider's pending escrow balance
      await prisma.providerWallet.upsert({
        where: { providerId: service.providerId },
        update: { pendingEscrow: { increment: providerShare } },
        create: {
          providerId: service.providerId,
          pendingEscrow: providerShare,
        },
      });
    }

    await prisma.transaction.create({
      data: {
        bookingId: booking.id,
        grossAmount,
        platformFee,
        providerShare,
        method: paymentMethod === "MOCK_ONLINE" ? "MOCK_ONLINE" : "CASH_ON_SERVICE",
        status: paymentStatus,
        gatewayName,
        gatewayTxnId,
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("Booking creation error:", error);
    return NextResponse.json(
      { error: "Failed to create booking." },
      { status: 500 }
    );
  }
}
