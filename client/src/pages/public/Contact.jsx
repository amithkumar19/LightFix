import { useState } from "react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name:"", email:"", subject:"", message:"" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({...form, [k]: e.target.value});
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post("/public/contact", form); toast.success("Message sent. We will get back to you."); setForm({name:"",email:"",subject:"",message:""}); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  return (
    <div className="container-page py-16 max-w-2xl">
      <h1 className="text-4xl font-extrabold">Contact</h1>
      <p className="muted mt-3">Questions about RITVYA or the platform? Send us a message.</p>
      <form onSubmit={submit} className="card p-6 mt-8 grid gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label">Name</label><input className="input" value={form.name} onChange={set("name")} required minLength={2}/></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={set("email")} required/></div>
        </div>
        <div><label className="label">Subject</label><input className="input" value={form.subject} onChange={set("subject")} required minLength={3}/></div>
        <div><label className="label">Message</label><textarea className="input min-h-32" value={form.message} onChange={set("message")} required minLength={10}/></div>
        <button className="btn-primary justify-self-start" disabled={busy}>{busy?"Sending...":"Send message"}</button>
      </form>
      <p className="text-xs muted mt-4">For issues with a specific streetlight, use the report flow instead of this form.</p>
    </div>
  );
}
