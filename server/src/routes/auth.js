
authRouter.post(
  "/resend-verification",
  requireAuth,
  requireCsrf,
  limiter(3),
  asyncHandler(async (req, res) => {
    // Stop if the email is already verified
    if (req.user.emailVerifiedAt) {
      return res.json({
        ok: true,
        message: "Your email is already verified.",
      });
    }

    // Check email provider configuration
    if (!emailConfigured) {
      throw new AppError(
        503,
        "Email delivery is not configured. Please contact support."
      );
    }

    // Invalidate previous unused verification tokens
    await prisma.emailVerificationToken.updateMany({
      where: {
        userId: req.user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    // Generate and send a new verification email
    const sent = await issueVerificationEmail(req.user);

    if (!sent) {
      throw new AppError(
        502,
        "Verification email could not be delivered. Please check the email provider configuration."
      );
    }

    return res.json({
      ok: true,
      message: "Verification email sent successfully. Please check your inbox and spam folder.",
    });
  })
);
