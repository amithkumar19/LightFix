import { AppError } from "../middleware/error.js";

// Only these transitions are allowed. Clients cannot change status; workers only progress repairs.
const allowed = {
  REPORTED: ["VERIFIED", "REJECTED"],
  VERIFIED: ["ASSIGNED", "REJECTED"],
  ASSIGNED: ["IN_PROGRESS", "VERIFIED", "REJECTED"],
  IN_PROGRESS: ["RESOLUTION_SUBMITTED", "VERIFIED", "REJECTED"],
  RESOLUTION_SUBMITTED: ["RESOLVED", "IN_PROGRESS", "VERIFIED", "REJECTED"],
  RESOLVED: ["IN_PROGRESS"], // reopen with justification
  REJECTED: ["VERIFIED"],
};

export function assertTransition(from, to, note) {
  if (!allowed[from]?.includes(to)) throw new AppError(400, `Cannot change status from ${from.replaceAll("_", " ")} to ${to.replaceAll("_", " ")}.`);
  if ((to === "REJECTED" || (from === "RESOLVED" && to === "IN_PROGRESS")) && !note) {
    throw new AppError(400, "A reason is required for this status change.");
  }
}

export function notify(prisma, userId, title, body, href) {
  return prisma.notification.create({ data: { userId, title, body, href } });
}

export function audit(prisma, adminId, action, targetType, targetId, details) {
  return prisma.auditLog.create({ data: { adminId, action, targetType, targetId: targetId || null, details: details || undefined } });
}
