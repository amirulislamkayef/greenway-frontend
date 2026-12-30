"use client";
import { useEffect, useState } from "react";
import { Pencil, Trash2, Plus, ShieldCheck, ShieldOff } from "lucide-react";
import { api } from "@/lib/api";
import { Skeleton, btnPrimary, btnGhost, inputCls, labelCls } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

export default function AdminOperatorsPage() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() { try { setItems(await api.get("/api/users?role=operator")); } catch (e) { toast.add({ type: "error", title: "Load failed", description: e.message }); } }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API load
    load();
  }, []);

  async function create(e) {
    e.preventDefault(); setBusy(true);
    try {
      const res = await fetch("/api/admin/create-operator", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Failed to create operator");
      toast.add({ title: "Operator created", description: `${json.data.name} (${json.data.email}) can now login.` });
      setForm({ name: "", email: "", phone: "", password: "" }); load();
    } catch (err) { toast.add({ type: "error", title: "Create failed", description: err.message }); }
    setBusy(false);
  }

  async function saveEdit(e) {
    e.preventDefault(); setBusy(true);
    try { await api.patch(`/api/users/${editing.id}`, editing); toast.add({ title: "Operator updated" }); setEditing(null); load(); }
    catch (err) { toast.add({ type: "error", title: "Update failed", description: err.message }); }
    setBusy(false);
  }
  async function toggleActive(op) {
    try { await api.patch(`/api/users/${op.id}`, { isActive: op.isActive === false ? true : false }); toast.add({ title: op.isActive === false ? "Operator activated" : "Operator deactivated" }); load(); }
    catch (e) { toast.add({ type: "error", title: "Failed", description: e.message }); }
  }
  async function remove(op) {
    if (!confirm(`Remove operator ${op.name}? Operators with collection history will be deactivated instead.`)) return;
    try { const d = await api.delete(`/api/users/${op.id}`); toast.add({ title: d.deactivated ? "Operator deactivated (has records)" : "Operator deleted" }); load(); }
    catch (e) { toast.add({ type: "error", title: "Remove failed", description: e.message }); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Manage operators</h1>
      <form onSubmit={create} className="mt-5 rounded-2xl border border-green-100 bg-white p-5">
        <h2 className="flex items-center gap-2 font-bold text-[#14532D]"><Plus className="size-4" /> Create operator account</h2>
        <p className="mt-1 text-sm text-gray-500">Only admins can create operators. The temporary password is never shown again after creation.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls}>Full name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className={labelCls}>Email *</label><input required type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className={labelCls}>Temporary password * (min 8)</label><input required className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        </div>
        <button disabled={busy} className={`${btnPrimary} mt-4`}>{busy ? "Creating..." : "Create operator"}</button>
      </form>

      {editing && (
        <form onSubmit={saveEdit} className="mt-5 rounded-2xl border border-[#15803D] bg-white p-5">
          <h2 className="font-bold text-[#14532D]">Edit operator: {editing.name}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Name</label><input className={inputCls} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={editing.phone || ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
          </div>
          <div className="mt-4 flex gap-2"><button disabled={busy} className={btnPrimary}>Save</button><button type="button" className={btnGhost} onClick={() => setEditing(null)}>Cancel</button></div>
        </form>
      )}

      <h2 className="mt-8 font-bold text-[#14532D]">Operators ({(items || []).length})</h2>
      {!items ? <div className="mt-4"><Skeleton rows={3} /></div> : items.length === 0 ? <p className="mt-4 rounded-2xl bg-white p-6 text-sm text-gray-500">No operators yet. Create the first operator above.</p> : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-green-100 bg-white">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#F0FDF4] text-[#14532D]"><tr>{["Operator", "Contact", "Status", "Actions"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
            <tbody>{items.map((op) => (
              <tr key={op.id} className="border-t border-green-50">
                <td className="px-4 py-3 font-medium">{op.name}</td>
                <td className="px-4 py-3">{op.email}<span className="block text-xs text-gray-400">{op.phone || "-"}</span></td>
                <td className="px-4 py-3">{op.isActive === false ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Inactive</span> : <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">Active</span>}</td>
                <td className="px-4 py-3"><div className="flex flex-wrap gap-2">
                  <button onClick={() => setEditing(op)} className={`${btnGhost} inline-flex items-center gap-1`}><Pencil className="size-3.5" /> Edit</button>
                  <button onClick={() => toggleActive(op)} className={`${btnGhost} inline-flex items-center gap-1`}>{op.isActive === false ? <ShieldCheck className="size-3.5" /> : <ShieldOff className="size-3.5" />} {op.isActive === false ? "Activate" : "Deactivate"}</button>
                  <button onClick={() => remove(op)} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"><Trash2 className="size-3.5" /> Delete</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
