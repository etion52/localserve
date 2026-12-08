import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding LocalServe database...");

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Create Service Categories
  const categoriesData = [
    {
      name: "Plumbing & Pipe Repair",
      slug: "plumbing",
      description: "Leak repairs, tap installations, bathroom fittings, and blockage removal.",
      iconName: "Wrench",
    },
    {
      name: "Electrical & Wiring",
      slug: "electrical",
      description: "Switchboard repairs, fan/light installation, inverter setup, and safety checks.",
      iconName: "Zap",
    },
    {
      name: "Deep Home Cleaning",
      slug: "home-cleaning",
      description: "Full home deep cleaning, sofa shampooing, kitchen degreasing, and sanitization.",
      iconName: "Sparkles",
    },
    {
      name: "AC & Appliance Repair",
      slug: "appliance-repair",
      description: "AC servicing, gas refilling, washing machine, and refrigerator repairs.",
      iconName: "Snowflake",
    },
  ];

  for (const cat of categoriesData) {
    await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  const plumbingCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: "plumbing" } });
  const electricalCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: "electrical" } });
  const cleaningCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: "home-cleaning" } });
  const acCat = await prisma.serviceCategory.findUniqueOrThrow({ where: { slug: "appliance-repair" } });

  // 2. Create a Demo Customer Account
  await prisma.user.upsert({
    where: { email: "customer@localserve.com" },
    update: {},
    create: {
      email: "customer@localserve.com",
      name: "Aarav Sharma",
      phone: "+91 98765 43210",
      passwordHash,
      role: "CUSTOMER",
      address: "Flat 402, Sunshine Heights, Station Road",
      city: "Mumbai",
      pincode: "400001",
      latitude: 19.076,
      longitude: 72.8777,
    },
  });

    // 2b. Create a Demo Admin Account
  await prisma.user.upsert({
    where: { email: "admin@localserve.com" },
    update: {},
    create: {
      email: "admin@localserve.com",
      name: "Platform Admin",
      passwordHash,
      role: "ADMIN",
      city: "Mumbai",
      pincode: "400001",
    },
  });


  // 3. Create Verified Service Providers + Services + Wallets
  const pro1User = await prisma.user.upsert({
    where: { email: "rajesh.plumbing@localserve.com" },
    update: {},
    create: {
      email: "rajesh.plumbing@localserve.com",
      name: "Rajesh Verma",
      phone: "+91 98201 11223",
      passwordHash,
      role: "PROVIDER",
      city: "Mumbai",
      pincode: "400001",
    },
  });

  const pro1Profile = await prisma.providerProfile.upsert({
    where: { userId: pro1User.id },
    update: {},
    create: {
      userId: pro1User.id,
      businessName: "QuickFix Plumbing Solutions",
      bio: "Certified master plumber with 8+ years of residential and commercial repair experience.",
      experienceYears: 8,
      verificationStatus: "VERIFIED",
      baseAddress: "Shop 12, Main Market, Dadar",
      city: "Mumbai",
      pincode: "400014",
      latitude: 19.0178,
      longitude: 72.8478,
      serviceRadiusKm: 15,
      averageRating: 4.8,
      totalReviews: 42,
      wallet: {
        create: {
          availableBalance: 2450.0,
          totalEarned: 18500.0,
        },
      },
    },
  });

  await prisma.service.createMany({
    data: [
      {
        providerId: pro1Profile.id,
        categoryId: plumbingCat.id,
        title: "Tap, Mixer & Shower Leak Repair",
        description: "Complete inspection and washer/cartridge replacement for leaking taps and mixers.",
        basePrice: 349.0,
        durationMinutes: 45,
      },
      {
        providerId: pro1Profile.id,
        categoryId: plumbingCat.id,
        title: "Kitchen & Bathroom Drain Unblocking",
        description: "High-pressure blockage clearing for sinks, floor drains, and washbasins.",
        basePrice: 499.0,
        durationMinutes: 60,
      },
    ],
    skipDuplicates: true,
  });

  const pro2User = await prisma.user.upsert({
    where: { email: "sneha.coolcare@localserve.com" },
    update: {},
    create: {
      email: "sneha.coolcare@localserve.com",
      name: "Sneha Kulkarni",
      phone: "+91 98204 55667",
      passwordHash,
      role: "PROVIDER",
      city: "Mumbai",
      pincode: "400050",
    },
  });

  const pro2Profile = await prisma.providerProfile.upsert({
    where: { userId: pro2User.id },
    update: {},
    create: {
      userId: pro2User.id,
      businessName: "CoolCare AC & Home Services",
      bio: "Authorized multi-brand AC technicians and certified electrical specialists.",
      experienceYears: 6,
      verificationStatus: "VERIFIED",
      baseAddress: "Plot 8, Linking Road, Bandra",
      city: "Mumbai",
      pincode: "400050",
      latitude: 19.0596,
      longitude: 72.8295,
      serviceRadiusKm: 20,
      averageRating: 4.9,
      totalReviews: 68,
      wallet: {
        create: {
          availableBalance: 5200.0,
          totalEarned: 34200.0,
        },
      },
    },
  });

  await prisma.service.createMany({
    data: [
      {
        providerId: pro2Profile.id,
        categoryId: acCat.id,
        title: "Split / Window AC Foam-Jet Deep Service",
        description: "2x faster cooling with high-pressure foam jet cleaning of indoor coils and drain tray.",
        basePrice: 599.0,
        durationMinutes: 60,
      },
      {
        providerId: pro2Profile.id,
        categoryId: electricalCat.id,
        title: "MCB, Fuse & Switchboard Repair",
        description: "Safe troubleshooting and replacement of tripping MCBs, burnt sockets, and regulators.",
        basePrice: 299.0,
        durationMinutes: 45,
      },
      {
        providerId: pro2Profile.id,
        categoryId: cleaningCat.id,
        title: "2BHK Complete Deep Home Sanitization",
        description: "Eco-friendly scrubbing, steam sanitization, and stain removal across all rooms.",
        basePrice: 2499.0,
        durationMinutes: 240,
      },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

  