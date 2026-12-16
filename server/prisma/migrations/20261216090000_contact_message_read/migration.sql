-- Add read state for admin contact inbox (safe, no data loss).
ALTER TABLE "ContactMessage" ADD COLUMN IF NOT EXISTS "isRead" BOOLEAN NOT NULL DEFAULT false;