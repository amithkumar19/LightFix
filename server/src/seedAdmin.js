
import "dotenv/config";
import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const email = (process.env.ADMIN_EMAIL || "admin@ritvya.local").toLowerCase();
const name = process.env.ADMIN_NAME || "Ritvya";
const password = "Ritvya@123";

async function main() {
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  const exists = await prisma.user.findUnique({
    where: { email },
  });

  if (exists) {
    await prisma.user.update({
      where: { email },
      data: { passwordHash },
    });

    console.log("Admin password updated:", email);
  } else {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
      },
    });

    console.log("Admin created:", email);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
