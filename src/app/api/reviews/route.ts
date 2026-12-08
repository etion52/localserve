import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, punctualityRating, qualityRating, valueRating, comment } =
      await req.json();

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { review: true },
    });

    if (!booking || booking.customerId !== user.id) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "You can only review completed services." },
        { status: 400 }
      );
    }

    if (booking.review) {
      return NextResponse.json(
        { error: "You have already reviewed this booking." },
        { status: 400 }
      );
    }

    const p = Number(punctualityRating);
    const q = Number(qualityRating);
    const v = Number(valueRating);
    const overallRating = Number(((p + q + v) / 3).toFixed(1));

    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        customerId: user.id,
        providerId: booking.providerId,
        punctualityRating: p,
        qualityRating: q,
        valueRating: v,
        overallRating,
        comment: comment || null,
        photoUrls: [],
      },
    });

    // Recalculate Provider's Live Rating
    const stats = await prisma.review.aggregate({
      where: { providerId: booking.providerId },
      _avg: { overallRating: true },
      _count: { id: true },
    });

    await prisma.providerProfile.update({
      where: { id: booking.providerId },
      data: {
        averageRating: Number((stats._avg.overallRating || overallRating).toFixed(1)),
        totalReviews: stats._count.id,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Review error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
