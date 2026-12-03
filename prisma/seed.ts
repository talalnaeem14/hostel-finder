import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { hostels } from "../data/hostels";
import type { Hostel } from "../types/hostel";

const prisma = new PrismaClient();

const extraHostels: Hostel[] = [
  { id: "16", name: "Lakeview Hostel", area: "Bahria Town Phase 7", city: "Rawalpindi", rent: 16000, gender: "Male", roomType: "Double", rating: 4.0, distanceKm: 9.0, amenities: ["WiFi", "Mess", "Laundry"], image: "/hostels/h1.svg", description: "Calm hostel near a park with a daily mess." },
  { id: "17", name: "Orchid Girls Residence", area: "F-11", city: "Islamabad", rent: 23000, gender: "Female", roomType: "Single", rating: 4.5, distanceKm: 5.6, amenities: ["WiFi", "AC", "Security", "Study Room"], image: "/hostels/h2.svg", description: "Private rooms with 24/7 security and a quiet study room." },
  { id: "18", name: "Brainy Bunk", area: "H-11", city: "Islamabad", rent: 10500, gender: "Male", roomType: "Shared", rating: 3.6, distanceKm: 2.9, amenities: ["WiFi", "Common Room"], image: "/hostels/h3.svg", description: "Simple, low-cost shared rooms close to campus." },
  { id: "19", name: "Jasmine Hall", area: "Gulberg Greens", city: "Islamabad", rent: 27000, gender: "Female", roomType: "Single", rating: 4.7, distanceKm: 10.2, amenities: ["WiFi", "AC", "Gym", "Parking", "Security"], image: "/hostels/h4.svg", description: "Spacious rooms with a gym and secure parking." },
  { id: "20", name: "Silver Oak Hostel", area: "Chaklala Scheme 3", city: "Rawalpindi", rent: 14000, gender: "Male", roomType: "Double", rating: 3.9, distanceKm: 12.5, amenities: ["WiFi", "Mess", "Backup Power"], image: "/hostels/h5.svg", description: "Reliable power backup and good food at a fair price." },
];

const allHostels: Hostel[] = [...hostels, ...extraHostels];

async function main() {
  // Clear old data (children first)
  await prisma.visitRequest.deleteMany();
  await prisma.favourite.deleteMany();
  await prisma.hostel.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.user.deleteMany();

  const [adminHash, ownerHash, userHash] = await Promise.all([
    bcrypt.hash("Admin@123", 10),
    bcrypt.hash("Owner@123", 10),
    bcrypt.hash("User@123", 10),
  ]);

  await prisma.user.create({
    data: { name: "Admin", email: "admin@test.com", passwordHash: adminHash, role: "ADMIN" },
  });
  const owner1 = await prisma.user.create({
    data: { name: "Owner One", email: "owner1@test.com", passwordHash: ownerHash, role: "OWNER" },
  });
  const owner2 = await prisma.user.create({
    data: { name: "Owner Two", email: "owner2@test.com", passwordHash: ownerHash, role: "OWNER" },
  });
  await prisma.user.create({
    data: { name: "Test User", email: "user@test.com", passwordHash: userHash, role: "USER" },
  });

  // Amenities (unique names)
  const amenityNames = Array.from(new Set(allHostels.flatMap((h) => h.amenities)));
  for (const name of amenityNames) {
    await prisma.amenity.create({ data: { name } });
  }

  // Hostels: first 10 owned by owner1, the rest by owner2
  for (const [index, h] of allHostels.entries()) {
    await prisma.hostel.create({
      data: {
        name: h.name,
        area: h.area,
        city: h.city,
        rent: h.rent,
        gender: h.gender,
        roomType: h.roomType,
        rating: h.rating,
        distanceKm: h.distanceKm,
        image: h.image,
        description: h.description,
        ownerId: index < 10 ? owner1.id : owner2.id,
        amenities: { connect: h.amenities.map((name) => ({ name })) },
      },
    });
  }

  console.log(`Seeded 4 users, ${amenityNames.length} amenities, ${allHostels.length} hostels`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });