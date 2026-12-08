import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ providerId: string }> }
) {
  try {
    const user = await getSession();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { providerId } = await params;
    const { status } = await req.json();

    if (status !== "VERIFIED" && status !== "REJECTED") {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const updated = await prisma.providerProfile.update({
      where: { id: providerId },
      data: { verificationStatus: status },
    });

    return NextResponse.json({ provider: updated });
  } catch (error) {
    console.error("Admin verify error:", error);
    return NextResponse.json(
      { error: "Failed to update provider verification." },
      { status: 500 }
    );
  }
}
