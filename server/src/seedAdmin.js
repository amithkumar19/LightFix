
import "dotenv/config";
import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const name = process.env.ADMIN_NAME || "Ritvya Admin";
const password = process.env.ADMIN_PASSWORD;

async function main() {
  if (!email || !password || password.length < 12) {
    throw new Error(
      "Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (12+ chars) before seeding an admin."
    );
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id
  });

  const exists = await prisma.user.findUnique({
    where: { email }
  });

  if (exists) {
    await prisma.user.update({
      where: { email },
      data: {
        role: "ADMIN",
        isActive: true,
        name,
        passwordHash
      }
    });

    console.log("Admin password updated:", email);
  } else {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN"
      }
    });

    console.log("Admin created:", email);
  }
}

main()
  .catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
