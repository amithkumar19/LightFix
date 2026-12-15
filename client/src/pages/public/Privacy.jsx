import { Link } from "react-router-dom";

const UPDATED = "13 May 2026";
function Section({ title, children }) { return <section className="space-y-3"><h2 className="text-xl font-bold text-navy">{title}</h2><div className="space-y-3 muted leading-relaxed">{children}</div></section>; }

export default function Privacy() {
  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold">Privacy Policy</h1>
      <p className="muted mt-2 text-sm">Last updated: {UPDATED}</p>
      <p className="muted mt-6 leading-relaxed">This policy explains how RITVYA handles personal information when you use this streetlight issue reporting and tracking platform. It is written for ordinary users. It describes how this deployment currently works, not features that are not configured.</p>

      <div className="mt-10 space-y-8">
        <Section title="1. Information we collect">
          <p>When you register, we collect your name, email address, and an optional phone number. When you submit a complaint, we collect the complaint title, description, address/landmark you provide, fault type, and any location coordinates or photograph you choose to submit.</p>
          <p>We also store security information needed to operate the service, such as hashed passwords, session records, CSRF tokens, and timestamps (including when you accepted the Privacy Policy and Terms during registration).</p>
        </Section>

        <Section title="2. Why we collect it">
          <p>We use this information to create and manage accounts, let you submit and track complaints, assign work to authorized maintenance workers, show complaint status history, prevent misuse, and keep the service secure.</p>
        </Section>

        <Section title="3. How information is stored and protected">
          <p>Account data and complaint records are stored in the application database. Passwords are hashed with Argon2id before storage; RITVYA does not store plain-text passwords. Session cookies are HTTP-only and use a CSRF token for protected actions. In production, session cookies should be served over HTTPS with secure cookie settings.</p>
          <p>Uploaded complaint photographs are stored by the configured storage backend for this deployment and are served only to signed-in users who are authorized to access the related complaint (the reporting citizen, an assigned maintenance worker, or an administrator). Do not upload sensitive personal images unrelated to the streetlight issue.</p>
        </Section>

        <Section title="4. Public tracking">
          <p>Anyone with a valid tracking code can see limited information: tracking code, complaint status, submission date, last update, resolution date (if any), a general area, and status history entries. Public tracking does not show your name, email, phone number, exact GPS coordinates, photographs, or internal notes. Treat the tracking code as confidential because it grants access to that limited status view.</p>
        </Section>

        <Section title="5. Who can access information">
          <p>Citizens can access their own account and complaint details. Maintenance workers can access complaints assigned to them. Administrators can access complaint and account information needed to operate the platform. Access to administrative routes is enforced on the server.</p>
          <p>Information may also be processed by service providers needed to run the deployment (for example hosting, database, or image storage providers), but only to operate the service. This deployment does not sell personal data.</p>
        </Section>

        <Section title="6. Retention and deletion">
          <p>Information is kept as long as needed for complaint handling, accountability, security, and legal/operational requirements of the organization running RITVYA. This deployment does not automatically delete personal data or uploaded images on a fixed schedule. Requests for access, correction, or deletion can be made to the platform operator (see Contact).</p>
        </Section>

        <Section title="7. Your requests and contact">
          <p>You can request access to, correction of, or deletion of your personal information by contacting the platform operator through the <Link to="/contact" className="text-blue font-semibold hover:underline">Contact page</Link>. The operator will respond as applicable to the deployment and applicable law, including India’s Digital Personal Data Protection Act, 2023 (DPDP Act) and applicable rules/notifications where they apply to the operator.</p>
        </Section>

        <Section title="8. Security incidents">
          <p>No system can be guaranteed perfectly secure. If the operator becomes aware of a personal-data breach that must be handled under applicable law or operational policy, the operator is responsible for taking reasonable response steps and making required notifications.</p>
        </Section>

        <Section title="9. Deployment limitations (important)">
          <p>This codebase currently does not include built-in email delivery or CAPTCHA. Email verification and emailed password-reset links require an email provider to be configured; until then, password reset tokens are stored securely but not emailed. This policy will be accurate only when those features are actually configured and enabled by the operator.</p>
        </Section>
      </div>

      <p className="mt-10 text-sm muted">See also: <Link to="/terms" className="text-blue font-semibold hover:underline">Terms of Use</Link>.</p>
    </div>
  );
}
