import { z } from "zod";
import { AppError } from "./error.js";

export function validate(schema) {
  return (req, _res, next) => {
    const r = schema.safeParse({ body: req.body, query: req.query, params: req.params });
    if (!r.success) {
      const details = r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
      return next(new AppError(400, "Invalid input.", details));
    }
    req.valid = r.data;
    next();
  };
}

export const zStr = (min, max) => z.string().trim().min(min).max(max);
