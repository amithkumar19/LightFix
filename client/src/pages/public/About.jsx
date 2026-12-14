export default function About() {
  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold">About RITVYA</h1>
      <p className="muted mt-3 text-lg">Report. Track. Illuminate.</p>
      <div className="prose prose-slate mt-8 space-y-5 muted leading-relaxed">
        <p>RITVYA is a civic technology platform that organizes how faulty streetlights are reported, reviewed, assigned, and repaired. It gives citizens a clear way to submit an issue and follow its progress, while giving administrators and maintenance workers the tools to coordinate the work.</p>
        <p>The platform records photo evidence, location details, status history, and repair proof so that every step is visible and accountable. RITVYA is built to support the organization that operates it; it does not by itself represent a government department, and it does not guarantee repairs unless an operating organization is actively using the system.</p>
        <p>Whether used by a municipality, a facilities team, or a community group, RITVYA aims to make streetlight maintenance more transparent, organized, and efficient.</p>
      </div>
    </div>
  );
}
