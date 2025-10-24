import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:8000";

export default function App() {
  const [contracts, setContracts] = useState([]);
  const [form, setForm] = useState({ title: "", counterparty: "", status: "draft" });
  const [statusFilter, setStatusFilter] = useState("");
  const [q, setQ] = useState("");

  const load = async () => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (q) params.q = q;
    const res = await axios.get(`${API}/contracts`, { params });
    setContracts(res.data);
  };

  useEffect(() => { load(); }, [statusFilter, q]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.counterparty) return;
    await axios.post(`${API}/contracts`, form);
    setForm({ title: "", counterparty: "", status: "draft" });
    load();
  };

  const setStatus = async (id, status) => {
    await axios.patch(`${API}/contracts/${id}`, { status });
    load();
  };

  return (
    <div style={{ maxWidth: 900, margin: "2rem auto", fontFamily: "system-ui" }}>
      <h1>Contract Mini-Manager</h1>

      <section style={{ margin: "1rem 0", padding: "1rem", border: "1px solid #ddd", borderRadius: 8 }}>
        <h2>Create Contract</h2>
        <form onSubmit={submit} style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr 1fr auto" }}>
          <input placeholder="Title" value={form.title}
                 onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input placeholder="Counterparty" value={form.counterparty}
                 onChange={(e) => setForm({ ...form, counterparty: e.target.value })} />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="expired">expired</option>
          </select>
          <button type="submit">Add</button>
        </form>
      </section>

      <section style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <strong>Filter:</strong>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All</option>
          <option value="draft">draft</option>
          <option value="active">active</option>
          <option value="expired">expired</option>
        </select>
        <input placeholder="Search title or counterparty…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1 }} />
      </section>

      <table width="100%" cellPadding="8" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f8f8f8" }}>
            <th align="left">Title</th>
            <th align="left">Counterparty</th>
            <th align="left">Status</th>
            <th align="left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {contracts.map(c => (
            <tr key={c.id} style={{ borderTop: "1px solid #eee" }}>
              <td>{c.title}</td>
              <td>{c.counterparty}</td>
              <td>{c.status}</td>
              <td>
                <button onClick={() => setStatus(c.id, "active")}>Set Active</button>{" "}
                <button onClick={() => setStatus(c.id, "expired")}>Set Expired</button>
              </td>
            </tr>
          ))}
          {contracts.length === 0 && (
            <tr><td colSpan="4" style={{ color: "#666" }}>No contracts found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
