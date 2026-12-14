export default function Terms() {
  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold">Terms of use</h1>
      <p className="muted mt-2 text-sm">Last updated: {new Date().getFullYear()}</p>
      <div className="prose prose-slate mt-8 space-y-5 muted leading-relaxed">
        <p>RITVYA is a tool for reporting and tracking streetlight issues. Submit false or misleading reports is not permitted.</p>
        <p>The platform does not automatically notify any government department, and it does not guarantee that a repair will be completed. Any operational commitment comes from the organization running RITVYA.</p>
        <p>Administrators and workers must use their accounts responsibly and only access complaint data as needed for their role. All actions are recorded in status history.</p>
        <p>Use of this platform is at your own risk. The operators are not liable for delays in response or decisions made by the responsible organization.</p>
      </div>
    </div>
  );
}
