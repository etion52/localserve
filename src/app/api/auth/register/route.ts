import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password, phone, role, city, pincode, businessName } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRole = role === "PROVIDER" ? "PROVIDER" : "CUSTOMER";

    // Create User (and ProviderProfile + Wallet if registering as a Pro)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
        role: userRole,
        city: city || "Mumbai",
        pincode: pincode || "400001",
        ...(userRole === "PROVIDER" && {
          providerProfile: {
            create: {
              businessName: businessName || `${name}'s Services`,
              baseAddress: `${city || "Local Area"}, ${pincode || "400001"}`,
              city: city || "Mumbai",
              pincode: pincode || "400001",
              latitude: 19.076,
              longitude: 72.8777,
              wallet: { create: {} },
            },
          },
        }),
      },
    });

    await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json(
      {
        message: "Account created successfully",
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 }
    );
  }
}
