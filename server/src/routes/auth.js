authRouter.post("/resend-verification", requireAuth, requireCsrf, limiter(3), asyncHandler(async (req, res) => {
  if (req.user.emailVerifiedAt) {
    return res.json({ ok: true, message: "Email already verified." });
  }

  if (!emailConfigured) {
    throw new AppError(503, "Email delivery is not configured.");
  }

  await prisma.emailVerificationToken.updateMany({
    where: { userId: req.user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  const sent = await issueVerificationEmail(req.user);

  if (!sent) {
    throw new AppError(502, "Verification email could not be delivered. Please try again later.");
  }

  res.json({ ok: true, message: "Verification email sent. Please check your inbox." });
}));
