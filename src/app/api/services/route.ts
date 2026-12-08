import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSession();
    if (!user || user.role !== "PROVIDER") {
      return NextResponse.json(
        { error: "Only registered providers can create services." },
        { status: 403 }
      );
    }

    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
    });

    if (!provider) {
      return NextResponse.json(
        { error: "Provider profile not found." },
        { status: 404 }
      );
    }

    const { categoryId, title, description, basePrice, durationMinutes } = await req.json();

    if (!categoryId || !title || !description || !basePrice) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        providerId: provider.id,
        categoryId,
        title,
        description,
        basePrice: Number(basePrice),
        durationMinutes: Number(durationMinutes) || 60,
      },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("Create service error:", error);
    return NextResponse.json(
      { error: "Failed to publish service." },
      { status: 500 }
    );
  }
}
