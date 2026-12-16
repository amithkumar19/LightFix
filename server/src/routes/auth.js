
import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import {
  hashPassword,
  verifyPassword,
  createSession,
  destroySession,
  requireAuth,
  requireCsrf,
} from "../middleware/auth.js";
import { randomToken, sha256 } from "../lib/crypto.js";
import {
  POLICY_VERSION,
  emailConfigured,
  requireEmailVerification,
  captchaConfigured,
} from "../lib/config.js";
import { sendMail } from "../lib/mailer.js";

export const authRouter = Router();

const body = (shape) =>
  z.object({
    body: z.object(shape),
    query: z.any(),
    params: z.any(),
  });

const limiter = (max, message = "Too many attempts. Try again later.") =>
  rateLimit({
    windowMs: 15 * 60_000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({ error: message }),
  });

const safeUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  emailVerified: Boolean(u.emailVerifiedAt),
});

const clientOrigin = () =>
  (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")[0]
    .trim()
    .replace(/\/$/, "");

authRouter.use(limiter(30));

async function verifyCaptcha(token) {
  if (!captchaConfigured) return;

  if (!token) {
    throw new AppError(400, "Bot check required. Please try again.");
  }

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
      }),
      signal: AbortSignal.timeout(8000),
    }
  );

  const result = await response.json();

  if (!result.success) {
    throw new AppError(400, "Bot check failed. Please try again.");
  }
}

async function issueVerificationEmail(user) {
  if (!requireEmailVerification) return false;

  const token = randomToken(32);

  await prisma.emailVerificationToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  const link = `${clientOrigin()}/verify-email?token=${token}`;

  try {
    await sendMail({
      to: user.email,
      subject: "Verify your RITVYA email",
      text: `Verify your email: ${link}\nThis link expires in 24 hours.`,
    });

    return true;
  } catch (error) {
    console.error("Verification email delivery failed:", error?.message);
    return false;
  }
}

const registerSchema = body({
  name: zStr(2, 80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  password: z.string().min(8).max(100),
  acceptedTerms: z.literal(true, {
    errorMap: () => ({
      message: "You must accept the Terms of Use and Privacy Policy.",
    }),
  }),
  captchaToken: z.string().max(2000).optional(),
});

// REGISTER
authRouter.post(
  "/register",
  limiter(5),
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    await verifyCaptcha(req.valid.body.captchaToken);

    const { name, email, phone, password } = req.valid.body;

    if (
      await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      })
    ) {
      throw new AppError(409, "An account with this email already exists.");
    }

    try {
      const user = await prisma.user.create({
        data: {
          name,
          email,
          phone: phone || null,
          passwordHash: await hashPassword(password),
          role: "CITIZEN",
          acceptedPolicyVersion: POLICY_VERSION,
          acceptedPolicyAt: new Date(),
          emailVerifiedAt: requireEmailVerification
            ? null
            : new Date(),
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          emailVerifiedAt: true,
        },
      });

      const verificationEmailSent =
        await issueVerificationEmail(user);

      const csrfToken = await createSession(res, user.id);

      res.status(201).json({
        user: safeUser(user),
        csrfToken,
        verificationRequired:
          requireEmailVerification && !user.emailVerifiedAt,
        verificationEmailSent,
      });
    } catch (error) {
      if (error?.code === "P2002") {
        throw new AppError(409, "An account with this email already exists.");
      }
      throw error;
    }
  })
);

// LOGIN
authRouter.post(
  "/login",
  limiter(10),
  validate(
    body({
      email: z.string().trim().toLowerCase().email(),
      password: z.string().min(1).max(100),
    })
  ),
  asyncHandler(async (req, res) => {
    const { email, password } = req.valid.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (
      !user ||
      !user.isActive ||
      !(await verifyPassword(user.passwordHash, password))
    ) {
      throw new AppError(401, "Incorrect email or password.");
    }

    const csrfToken = await createSession(res, user.id);

    res.json({
      user: safeUser(user),
      csrfToken,
    });
  })
);

// LOGOUT
authRouter.post(
  "/logout",
  requireAuth,
  requireCsrf,
  asyncHandler(async (req, res) => {
    await destroySession(req, res);
    res.json({ ok: true });
  })
);

// CURRENT USER
authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({
      user: safeUser(req.user),
      csrfToken: req.session.csrfToken,
    });
  })
);

// UPDATE PROFILE
authRouter.patch(
  "/me",
  requireAuth,
  requireCsrf,
  validate(
    body({
      name: zStr(2, 80).optional(),
      phone: z.string().trim().max(20).optional().or(z.literal("")),
    })
  ),
  asyncHandler(async (req, res) => {
    const { name, phone } = req.valid.body;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name ? { name } : {}),
        ...(phone !== undefined ? { phone: phone || null } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        emailVerifiedAt: true,
      },
    });

    res.json({ user: safeUser(user) });
  })
);

// EMAIL VERIFICATION
const tokenSchema = body({
  token: z.string().min(10).max(200),
});

authRouter.post(
  "/verify-email",
  limiter(10),
  validate(tokenSchema),
  asyncHandler(async (req, res) => {
    const rec = await prisma.emailVerificationToken.findUnique({
      where: {
        tokenHash: sha256(req.valid.body.token),
      },
    });

    if (!rec || rec.usedAt || rec.expiresAt < new Date()) {
      throw new AppError(400, "This verification link is invalid or expired.");
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: rec.userId },
        data: { emailVerifiedAt: new Date() },
      }),
      prisma.emailVerificationToken.updateMany({
        where: {
          userId: rec.userId,
          usedAt: null,
        },
        data: { usedAt: new Date() },
      }),
    ]);

    res.json({ ok: true });
  })
);

// RESEND VERIFICATION EMAIL
authRouter.post(
  "/resend-verification",
  requireAuth,
  requireCsrf,
  limiter(3),
  asyncHandler(async (req, res) => {
    if (req.user.emailVerifiedAt) {
      return res.json({
        ok: true,
        message: "Your email is already verified.",
      });
    }

    if (!emailConfigured) {
      throw new AppError(
        503,
        "Email delivery is not configured. Please contact support."
      );
    }

    await prisma.emailVerificationToken.updateMany({
      where: {
        userId: req.user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    const sent = await issueVerificationEmail(req.user);

    if (!sent) {
      throw new AppError(
        502,
        "Verification email could not be delivered. Check email provider configuration."
      );
    }

    return res.json({
      ok: true,
      message:
        "Verification email sent successfully. Check your inbox and spam folder.",
    });
  })
);

// FORGOT PASSWORD
authRouter.post(
  "/forgot-password",
  limiter(3),
  validate(
    body({
      email: z.string().trim().toLowerCase().email(),
    })
  ),
  asyncHandler(async (req, res) => {
    if (!emailConfigured) {
      throw new AppError(
        503,
        "Password reset email delivery is not configured."
      );
    }

    const { email } = req.valid.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (user && user.isActive) {
      const token = randomToken(32);

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: sha256(token),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });

      const link = `${clientOrigin()}/reset-password?token=${token}`;

      try {
        await sendMail({
          to: user.email,
          subject: "Reset your RITVYA password",
          text: `Reset your password: ${link}\nThis link expires in 1 hour. If you did not request this, ignore this email.`,
        });
      } catch (error) {
        console.error("Password reset email delivery failed:", error?.message);
      }
    }

    res.json({
      ok: true,
      message: "If the account exists, a reset link has been sent.",
    });
  })
);

// RESET PASSWORD
authRouter.post(
  "/reset-password",
  limiter(5),
  validate(
    body({
      token: z.string().min(10).max(200),
      password: z.string().min(8).max(100),
    })
  ),
  asyncHandler(async (req, res) => {
    const { token, password } = req.valid.body;

    const rec = await prisma.passwordResetToken.findUnique({
      where: {
        tokenHash: sha256(token),
      },
    });

    if (!rec || rec.usedAt || rec.expiresAt < new Date()) {
      throw new AppError(400, "This reset link is invalid or expired.");
    }

    const hash = await hashPassword(password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: rec.userId },
        data: { passwordHash: hash },
      }),
      prisma.passwordResetToken.update({
        where: { id: rec.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId: rec.userId },
      }),
    ]);

    res.json({ ok: true });
  })
);
