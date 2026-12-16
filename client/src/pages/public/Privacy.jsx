import { Link } from "react-router-dom";

const UPDATED = "16 Dec 2026";
function Section({ title, children }) { return <section className="space-y-3"><h2 className="text-xl font-bold text-navy">{title}</h2><div className="space-y-3 muted leading-relaxed">{children}</div></section>; }

export default function Privacy() {
  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold">Privacy Policy</h1>
      <p className="muted mt-2 text-sm">Last updated: {UPDATED}</p>
      <p className="muted mt-6 leading-relaxed">This policy explains how RITVYA handles personal information when you use this streetlight issue reporting and tracking platform. It describes how this deployment is designed to operate. The organization publishing this site is the platform operator; this software does not assert a legal company name or government affiliation. Operator contact details are provided through the <Link to="/contact" className="text-blue font-semibold hover:underline">Contact page</Link>.</p>

      <div className="mt-10 space-y-8">
        <Section title="1. Information we collect">
          <p>When you register, we collect your name, email address, and an optional phone number. When you submit a complaint, we collect the complaint title, description, address/landmark you provide, fault type, and any location coordinates or photograph you choose to submit.</p>
          <p>We store security information needed to operate the service, such as Argon2id password hashes, session records, CSRF tokens, hashed email-verification/password-reset tokens, and timestamps such as when you accepted the Privacy Policy and Terms during registration.</p>
          <p>The contact form collects your name, email address, subject, and message. Administrators can view and mark those messages as read.</p>
        </Section>

        <Section title="2. Why we collect it">
          <p>We use this information to create and manage accounts, submit and track complaints, assign work to authorized maintenance workers, show complaint status history, respond to contact messages, prevent misuse, and keep the service secure.</p>
        </Section>

        <Section title="3. How information is stored and protected">
          <p>Account, session, complaint, notification, audit, verification, and contact-message records are stored in a managed PostgreSQL database. Passwords are hashed with Argon2id; RITVYA does not store plain-text passwords. Session cookies are HTTP-only and protected by a CSRF token for state-changing requests. In production, session cookies are Secure and configured for the frontend/backend domain relationship.</p>
          <p>In production, uploaded photographs are stored as authenticated Cloudinary assets. The database stores only a server-side reference, and the API serves the image only to the reporting citizen, an assigned maintenance worker, or an administrator. Development may use local disk storage.</p>
          <p>Hosting and infrastructure are provided by the operators of this deployment, which may include Vercel for the frontend, Render for the API, and a managed PostgreSQL provider. If configured, Cloudinary stores images, an email API provider delivers account emails, and Cloudflare Turnstile helps protect public forms. These providers process data only to operate the configured service.</p>
        </Section>

        <Section title="4. Public tracking">
          <p>Anyone with a valid tracking code can see limited information: tracking code, complaint status, submission date, last update, resolution date (if any), a general area, and status history entries. Public tracking does not show your name, email, phone number, exact GPS coordinates, photographs, internal notes, or contact messages. Treat the tracking code as confidential because it grants access to that limited status view.</p>
        </Section>

        <Section title="5. Who can access information">
          <p>Citizens can access their own account and complaint details. Maintenance workers can access complaints assigned to them. Administrators can access complaint, account, and contact-message information needed to operate the platform. These access rules are enforced on the server, not only in the interface.</p>
          <p>RITVYA does not sell personal data.</p>
        </Section>

        <Section title="6. Retention and deletion">
          <p>Information is kept as long as needed for complaint handling, accountability, security, and the legal or operational requirements of the operator. This deployment does not automatically delete personal data, contact messages, or uploaded images on a fixed schedule. Requests for access, correction, or deletion can be made through the <Link to="/contact" className="text-blue font-semibold hover:underline">Contact page</Link>; the operator will respond under applicable policy and law.</p>
        </Section>

        <Section title="7. Your rights and applicable law">
          <p>Depending on where you live and where the operator is established, you may have rights to access, correct, or request deletion of personal information. Where India's Digital Personal Data Protection Act, 2023 (DPDP Act) and applicable rules apply to the operator, requests will be handled consistently with that law. This policy does not claim certification or a compliance status that has not been independently verified.</p>
        </Section>

        <Section title="8. Security incidents">
          <p>No system can be guaranteed perfectly secure. If the operator becomes aware of a personal-data breach that must be handled under applicable law or operational policy, the operator is responsible for taking reasonable response steps and making required notifications.</p>
        </Section>

        <Section title="9. Service configuration limits">
          <p>Email verification, emailed password resets, CAPTCHA, and authenticated photo storage operate only when the operator configures the required provider credentials. If a provider is not configured, the relevant feature is unavailable rather than silently bypassed. New public accounts require email verification in production.</p>
        </Section>
      </div>

      <p className="mt-10 text-sm muted">See also: <Link to="/terms" className="text-blue font-semibold hover:underline">Terms of Use</Link>.</p>
    </div>
  );
}
