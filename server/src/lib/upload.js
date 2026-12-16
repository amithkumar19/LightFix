import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { AppError } from "../middleware/error.js";

const uploadDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const MAX_BYTES = 5 * 1024 * 1024;
const folder = "ritvya/complaints";

const cloudName = () => (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
const cloudKey = () => (process.env.CLOUDINARY_API_KEY || "").trim();
const cloudSecret = () => (process.env.CLOUDINARY_API_SECRET || "").trim();
export const cloudinaryConfigured = () => Boolean(cloudName() && cloudKey() && cloudSecret());

cloudinary.config({
  cloud_name: cloudName(),
  api_key: cloudKey(),
  api_secret: cloudSecret(),
  secure: true,
});

export function isApprovedImage(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: ".jpg", mime: "image/jpeg" };
  if (buf.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => buf[i] === b)) return { ext: ".png", mime: "image/png" };
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return { ext: ".webp", mime: "image/webp" };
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

async function uploadToCloudinary(file) {
  const publicId = crypto.randomBytes(16).toString("hex");
  const dataUri = `data:${file.approved.mime};base64,${file.buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    public_id: publicId,
    resource_type: "image",
    type: "authenticated",
    overwrite: false,
  });
  if (!result?.public_id) throw new Error("Cloudinary upload returned no identifier.");
  return String(result.public_id);
}

export async function saveApprovedImage(req, _res, next) {
  try {
    if (!req.file) return next();
    const approved = isApprovedImage(req.file.buffer);
    if (!approved) return next(new AppError(400, "Only JPG, PNG, or WEBP images are allowed."));
    req.file.approved = approved;
    if (cloudinaryConfigured()) {
      const id = await uploadToCloudinary(req.file);
      req.file.storedRef = `/uploads/cloud/${encodeURIComponent(id)}`;
      return next();
    }
    if (process.env.NODE_ENV === "production") return next(new AppError(503, "Image storage is not configured. Contact the administrator."));
    const name = crypto.randomBytes(24).toString("hex") + approved.ext;
    fs.writeFileSync(path.join(uploadDir, name), req.file.buffer, { flag: "wx" });
    req.file.savedName = name;
    next();
  } catch (e) { next(e); }
}

export const photoUrl = (req) => req.file?.storedRef || (req.file?.savedName ? `/uploads/${req.file.savedName}` : null);

export function cloudinaryDeliveryUrl(publicId) {
  // Signed authenticated asset; the URL is only used by the server proxy, never returned to clients.
  return cloudinary.url(publicId, { type: "authenticated", resource_type: "image", secure: true, sign_url: true });
}
