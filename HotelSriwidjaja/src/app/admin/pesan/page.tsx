"use client";
import { useEffect, useState } from "react";
import { getAllMessages, markMessageRead, type Message } from "@/lib/db";

export default function AdminPesanPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selected, setSelected] = useState<Message | null>(null);

  const load = () => setMessages(getAllMessages());

  useEffect(() => { load(); }, []);

  const handleRead = (msg: Message) => {
    markMessageRead(msg.id);
    setSelected(msg);
    load();
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Pesan Masuk</h1>
        <p>Pesan dari pengguna dan calon tamu hotel</p>
      </div>

      {messages.length === 0 ? (
        <div className="admin-empty">Belum ada pesan masuk.</div>
      ) : (
        <div className="admin-message-layout">

          <div className="admin-message-list">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`admin-message-item ${!m.read ? "unread" : ""} ${selected?.id === m.id ? "selected" : ""}`}
                onClick={() => handleRead(m)}
                id={`msg-${m.id}`}
              >
                <div className="admin-message-sender">
                  {!m.read && <span className="admin-unread-dot" />}
                  <strong>{m.name}</strong>
                </div>
                <div className="admin-message-subject">{m.subject || "(tanpa subjek)"}</div>
                <div className="admin-message-date">{new Date(m.createdAt).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}</div>
              </div>
            ))}
          </div>

          <div className="admin-message-detail">
            {selected ? (
              <>
                <div className="admin-message-detail-header">
                  <h3>{selected.subject || "(tanpa subjek)"}</h3>
                  <div className="admin-message-detail-meta">
                    <span><strong>Dari:</strong> {selected.name} ({selected.email})</span>
                    {selected.phone && <span><strong>Telepon:</strong> {selected.phone}</span>}
                    <span><strong>Dikirim:</strong> {new Date(selected.createdAt).toLocaleString("id-ID")}</span>
                  </div>
                </div>
                <div className="admin-message-body">{selected.body}</div>
              </>
            ) : (
              <div className="admin-message-placeholder">
                Pilih pesan untuk melihat isinya.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
