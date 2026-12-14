export default function Privacy() {
  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold">Privacy policy</h1>
      <p className="muted mt-2 text-sm">Last updated: {new Date().getFullYear()}</p>
      <div className="prose prose-slate mt-8 space-y-5 muted leading-relaxed">
        <p>RITVYA stores the information you provide to operate the reporting workflow: your name, email, optional phone number, complaint details, location coordinates, and uploaded images.</p>
        <p>We use session cookies to keep you signed in and a CSRF token to protect your requests. Passwords are hashed with Argon2id and are never stored in plain text.</p>
        <p>Complaint status and limited history are visible to anyone with the tracking code. Your full account details are not shown publicly.</p>
        <p>You can contact the platform operator through the Contact page to ask about your data. This demo deployment stores uploaded images on the configured storage backend and does not sell personal data.</p>
      </div>
    </div>
  );
}
