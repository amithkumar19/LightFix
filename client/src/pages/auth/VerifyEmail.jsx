
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, errMsg } from "../../lib/api";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [state, setState] = useState("");
  const [resendState, setResendState] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setState("Verifying...");

    try {
      await api.post("/auth/verify-email", { token });
      setState("verified");
    } catch (e) {
      setState(errMsg(e));
    }
  };

  const resend = async () => {
    setResendState("Sending...");

    try {
      const { data } = await api.post("/auth/resend-verification");
      setResendState(data.message || "Verification email sent. Check your inbox.");
    } catch (e) {
      setResendState(errMsg(e));
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md card p-7">
        <h1 className="text-2xl font-extrabold">Verify your email</h1>

        <p className="muted text-sm mt-2">
          Enter the token from your verification email. Verification links expire after 24 hours.
        </p>

        {state === "verified" ? (
          <div className="mt-6 rounded-lg bg-success/10 border border-success/20 text-success text-sm p-4">
            Email verified. You can now submit complaints.{" "}
            <Link to="/citizen/dashboard" className="font-semibold underline">
              Go to dashboard
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="mt-6 grid gap-4">
              <div>
                <label className="label">Verification token</label>
                <input
                  className="input font-mono text-xs"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  required
                />
              </div>

              {state && state !== "Verifying..." && (
                <div className="rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm p-3">
                  {state}
                </div>
              )}

              <button
                className="btn-primary w-full"
                disabled={state === "Verifying..."}
              >
                {state === "Verifying..." ? "Verifying..." : "Verify email"}
              </button>
            </form>

            <div className="mt-5 border-t pt-4">
              <p className="text-sm muted mb-3">
                Didn't receive the verification email?
              </p>

              <button
                type="button"
                className="btn-primary w-full"
                onClick={resend}
                disabled={resendState === "Sending..."}
              >
                {resendState === "Sending..."
                  ? "Sending..."
                  : "Resend verification email"}
              </button>

              {resendState && resendState !== "Sending..." && (
                <p className="text-sm mt-3">{resendState}</p>
              )}
            </div>
          </>
        )}

        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="text-blue font-semibold hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
