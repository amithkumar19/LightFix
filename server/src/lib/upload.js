import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { AppError } from "../middleware/error.js";

const uploadDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const MAX_BYTES = 5 * 1024 * 1024;

export function isApprovedImage(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
  if (buf.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => buf[i] === b)) return ".png";
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return ".webp";
  return null;
}

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) cb(null, true);
    else cb(new AppError(400, "Only JPG, PNG, or WEBP images are allowed."));
  },
});

export function saveApprovedImage(req, _res, next) {
  if (!req.file) return next();
  const ext = isApprovedImage(req.file.buffer);
  if (!ext) return next(new AppError(400, "Only JPG, PNG, or WEBP images are allowed."));
  const name = crypto.randomBytes(24).toString("hex") + ext;
  fs.writeFileSync(path.join(uploadDir, name), req.file.buffer, { flag: "wx" });
  req.file.savedName = name;
  next();
}

export const photoUrl = (req) => req.file?.savedName ? `/uploads/${req.file.savedName}` : null;
