import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookingId } = await params;
    const { action, otp } = await req.json();

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { provider: true, transaction: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (action === "CANCEL") {
      if (booking.customerId !== user.id && booking.provider.userId !== user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" },
      });
      return NextResponse.json({ booking: updated });
    }

    if (booking.provider.userId !== user.id) {
      return NextResponse.json(
        { error: "Only the assigned provider can update this job." },
        { status: 403 }
      );
    }

    if (action === "ACCEPT") {
      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "ACCEPTED" },
      });
      return NextResponse.json({ booking: updated });
    }

    if (action === "ON_THE_WAY") {
      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "ON_THE_WAY" },
      });
      return NextResponse.json({ booking: updated });
    }

    if (action === "START_JOB") {
      if (!otp || otp !== booking.startOtp) {
        return NextResponse.json(
          { error: "Invalid Start OTP. Ask the customer for their 4-digit Start Code." },
          { status: 400 }
        );
      }
      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "IN_PROGRESS" },
      });
      return NextResponse.json({ booking: updated });
    }

    if (action === "COMPLETE_JOB") {
      if (!otp || otp !== booking.endOtp) {
        return NextResponse.json(
          { error: "Invalid Completion OTP. Ask the customer for their 4-digit End Code." },
          { status: 400 }
        );
      }

      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "COMPLETED" },
      });

      if (booking.transaction) {
        const share = Number(booking.transaction.providerShare);
        await prisma.transaction.update({
          where: { id: booking.transaction.id },
          data: { status: "PAID" },
        });

        await prisma.providerWallet.upsert({
          where: { providerId: booking.providerId },
          update: {
            availableBalance: { increment: share },
            totalEarned: { increment: share },
            ...(booking.transaction.method === "MOCK_ONLINE"
              ? { pendingEscrow: { decrement: share } }
              : {}),
          },
          create: {
            providerId: booking.providerId,
            availableBalance: share,
            totalEarned: share,
          },
        });
      }

      return NextResponse.json({ booking: updated });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Status update error:", error);
    return NextResponse.json({ error: "Failed to update booking status" }, { status: 500 });
  }
}
