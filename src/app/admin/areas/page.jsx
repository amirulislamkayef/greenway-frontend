"use client";
import { useEffect, useState } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { Skeleton, btnPrimary, btnGhost, inputCls, labelCls } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

export default function AdminAreasPage() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState({ areaName: "", city: "", description: "", isActive: true });
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  async function load() { try { setItems(await api.get("/api/areas")); } catch (e) { toast.add({ type: "error", title: "Load failed", description: e.message }); } }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API load
    load();
  }, []);
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      if (editing) await api.put(`/api/areas/${editing}`, form); else await api.post("/api/areas", form);
      toast.add({ title: editing ? "Area updated" : "Area created" });
      setForm({ areaName: "", city: "", description: "", isActive: true }); setEditing(null); load();
    } catch (err) { toast.add({ type: "error", title: "Save failed", description: err.message }); }
    setBusy(false);
  }
  async function remove(a) {
    if (!confirm(`Delete area "${a.areaName}"? Areas used in requests will be deactivated instead.`)) return;
    try { const d = await api.delete(`/api/areas/${a._id}`); toast.add({ title: d.deactivated ? "Area deactivated (has requests)" : "Area deleted" }); load(); }
    catch (e) { toast.add({ type: "error", title: "Delete failed", description: e.message }); }
  }
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Manage service areas</h1>
      <p className="mt-1 text-sm text-gray-500">Customers can only request pickups in active areas.</p>
      <form onSubmit={submit} className="mt-5 rounded-2xl border border-green-100 bg-white p-5">
        <h2 className="flex items-center gap-2 font-bold text-[#14532D]"><Plus className="size-4" /> {editing ? "Edit area" : "Create area"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls}>Area name *</label><input required className={inputCls} value={form.areaName} onChange={(e) => setForm({ ...form, areaName: e.target.value })} /></div>
          <div><label className={labelCls}>City / district</label><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Description</label><input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><label className={labelCls}>Status</label><select className={inputCls} value={form.isActive ? "active" : "inactive"} onChange={(e) => setForm({ ...form, isActive: e.target.value === "active" })}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        </div>
        <div className="mt-4 flex gap-2"><button disabled={busy} className={btnPrimary}>{busy ? "Saving..." : editing ? "Save changes" : "Create area"}</button>{editing && <button type="button" className={btnGhost} onClick={() => { setEditing(null); setForm({ areaName: "", city: "", description: "", isActive: true }); }}>Cancel</button>}</div>
      </form>
      {!items ? <div className="mt-5"><Skeleton rows={3} /></div> : items.length === 0 ? <p className="mt-5 rounded-2xl bg-white p-6 text-sm text-gray-500">No service areas yet.</p> : (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-green-100 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#F0FDF4] text-[#14532D]"><tr>{["Area", "City", "Description", "Status", "Actions"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
            <tbody>{items.map((a) => (
              <tr key={a._id} className="border-t border-green-50">
                <td className="px-4 py-3 font-medium">{a.areaName}</td><td className="px-4 py-3">{a.city || "-"}</td><td className="px-4 py-3">{a.description || "-"}</td>
                <td className="px-4 py-3">{a.isActive ? <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">Active</span> : <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-semibold">Inactive</span>}</td>
                <td className="px-4 py-3"><div className="flex gap-2">
                  <button onClick={() => { setEditing(a._id); setForm({ areaName: a.areaName, city: a.city || "", description: a.description || "", isActive: a.isActive !== false }); }} className={`${btnGhost} inline-flex items-center gap-1`}><Pencil className="size-3.5" /> Edit</button>
                  <button onClick={() => remove(a)} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100"><Trash2 className="size-3.5" /> Delete</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
