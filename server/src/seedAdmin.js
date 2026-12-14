import "dotenv/config";
import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const email = (process.env.ADMIN_EMAIL || "admin@ritvya.local").toLowerCase();
const name = process.env.ADMIN_NAME || "Ritvya Admin";
const password = process.env.ADMIN_PASSWORD || "ChangeMe!12345";

async function main() {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) { console.log("Admin already exists:", email); return; }
  await prisma.user.create({ data: { name, email, passwordHash: await argon2.hash(password, { type: argon2.argon2id }), role: "ADMIN" } });
  console.log("Admin created:", email);
}
main().finally(() => prisma.$disconnect());
