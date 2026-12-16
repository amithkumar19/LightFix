import { Link } from "react-router-dom";

const UPDATED = "16 Dec 2026";
function Section({ title, children }) { return <section className="space-y-3"><h2 className="text-xl font-bold text-navy">{title}</h2><div className="space-y-3 muted leading-relaxed">{children}</div></section>; }

export default function Terms() {
  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold">Terms of Use</h1>
      <p className="muted mt-2 text-sm">Last updated: {UPDATED}</p>
      <p className="muted mt-6 leading-relaxed">These terms govern use of RITVYA, a streetlight issue reporting and tracking platform. By using RITVYA, you agree to use it lawfully and responsibly.</p>

      <div className="mt-10 space-y-8">
        <Section title="1. What RITVYA is">
          <p>RITVYA helps people report streetlight issues, track status updates, and support maintenance workflows. RITVYA is not an official government portal and is not affiliated with any government department unless the actual operator clearly states otherwise. The organization publishing this site is the platform operator; operator contact details are available through the <Link to="/contact" className="text-blue font-semibold hover:underline">Contact page</Link>.</p>
        </Section>

        <Section title="2. Your responsibilities">
          <p>You must provide accurate information and use your own account. You must not submit false, misleading, duplicate, abusive, or malicious complaints. You must not upload illegal, harmful, or inappropriate images, or images unrelated to the reported issue.</p>
          <p>You must not attempt unauthorized access, probe or exploit vulnerabilities, interfere with the service, misuse tracking codes, bypass bot checks, or access another person's data. Tracking codes and reset links should be treated as confidential.</p>
        </Section>

        <Section title="3. Accounts and roles">
          <p>Citizen accounts may be created through public registration. In production, new accounts must verify their email address. Administrator and maintenance-worker accounts are created and managed by authorized administrators only. Administrators and workers must access complaint and contact information only for legitimate operational purposes and handle personal information responsibly.</p>
        </Section>

        <Section title="4. Reports and repairs">
          <p>Submitting a report does not guarantee inspection, assignment, repair, or a specific response time. RITVYA does not automatically notify any government department. Any repair commitment or service obligation comes from the organization actually operating the platform, not from the software alone.</p>
        </Section>

        <Section title="5. Contact messages">
          <p>Messages sent through the contact form are stored for the operator and may trigger an email notification to the configured administrator. Do not send sensitive personal information through the contact form unless it is necessary for your request.</p>
        </Section>

        <Section title="6. Enforcement">
          <p>The operator may restrict, suspend, or remove access for misuse, security risk, or violation of these terms, subject to applicable law and the operator's policies. Important account and complaint actions may be recorded for accountability.</p>
        </Section>

        <Section title="7. Liability and availability">
          <p>The platform is provided on an "as available" basis. To the extent permitted by applicable law, the operator is not responsible for losses caused by outages, incorrect user-submitted information, or delays/decisions by the organization responsible for repairs. These terms do not limit responsibilities that cannot be excluded under applicable law.</p>
        </Section>

        <Section title="8. Contact and legal review">
          <p>Questions about these terms or the platform can be sent through the <Link to="/contact" className="text-blue font-semibold hover:underline">Contact page</Link>. The operator should review these terms with qualified legal counsel before public launch for the operator's jurisdiction and applicable data-protection obligations.</p>
        </Section>
      </div>

      <p className="mt-10 text-sm muted">See also: <Link to="/privacy" className="text-blue font-semibold hover:underline">Privacy Policy</Link>.</p>
    </div>
  );
}
