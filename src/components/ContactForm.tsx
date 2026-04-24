"use client";
import { useState } from "react";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 5000);
    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
  };

  return (
    <form onSubmit={handleSubmit}>
      {sent && (
        <div style={{ background: "#DEF7EC", color: "#03543F", padding: "1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.5rem", fontWeight: 500 }}>
          Pesan Anda telah terkirim! Kami akan segera menghubungi Anda.
        </div>
      )}
      <div className="form-row">
        <div className="form-group">
          <label>Nama</label>
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Telepon</label>
          <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Subjek</label>
          <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
        </div>
      </div>
      <div className="form-group">
        <label>Pesan</label>
        <textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
      </div>
      <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Kirim Pesan</button>
    </form>
  );
}
