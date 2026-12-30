"use client";
import { useEffect, useState } from "react";
import { Pencil, ShieldOff, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { Skeleton, btnPrimary, btnGhost, inputCls, labelCls } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

export default function AdminCentersPage() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState({ centerName: "", location: "", description: "", isActive: true });
  const [editing, setEditing] = useState(null);
  async function load() { try { setItems(await api.get("/api/centers")); } catch (e) { toast.add({ type: "error", title: "Load failed", description: e.message }); } }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API load
    load();
  }, []);
  async function submit(e) {
    e.preventDefault();
    try { if (editing) await api.put(`/api/centers/${editing}`, form); else await api.post("/api/centers", form); toast.add({ title: "Saved" }); setForm({ centerName: "", location: "", description: "", isActive: true }); setEditing(null); load(); }
    catch (err) { toast.add({ type: "error", title: "Save failed", description: err.message }); }
  }
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Recycling centers</h1>
      <p className="mt-1 text-sm text-gray-500">Operators select an active center when recording recycling.</p>
      <form onSubmit={submit} className="mt-5 rounded-2xl border border-green-100 bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls}>Center name *</label><input required className={inputCls} value={form.centerName} onChange={(e) => setForm({ ...form, centerName: e.target.value })} /></div>
          <div><label className={labelCls}>Location</label><input className={inputCls} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Description</label><input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div><label className={labelCls}>Status</label><select className={inputCls} value={form.isActive ? "active" : "inactive"} onChange={(e) => setForm({ ...form, isActive: e.target.value === "active" })}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        </div>
        <div className="mt-4 flex gap-2"><button className={btnPrimary}>{editing ? "Save changes" : "Create center"}</button>{editing && <button type="button" className={btnGhost} onClick={() => { setEditing(null); setForm({ centerName: "", location: "", description: "", isActive: true }); }}>Cancel</button>}</div>
      </form>
      {!items ? <Skeleton rows={3} /> : (
        <div className="mt-5 space-y-3">
          {items.map((c) => (
            <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-100 bg-white p-4">
              <div><p className="font-semibold text-[#14532D]">{c.centerName}</p><p className="text-sm text-gray-500">{c.location} · {c.description}</p></div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.isActive ? "bg-green-100 text-green-800" : "bg-gray-200"}`}>{c.isActive ? "Active" : "Inactive"}</span>
                <button className={`${btnGhost} inline-flex items-center gap-1`} onClick={() => { setEditing(c._id); setForm({ centerName: c.centerName, location: c.location || "", description: c.description || "", isActive: c.isActive !== false }); }}><Pencil className="size-3.5" /> Edit</button>
                <button className={`${btnGhost} inline-flex items-center gap-1`} onClick={async () => { await api.put(`/api/centers/${c._id}`, { isActive: c.isActive === false }); load(); }}>{c.isActive ? <><ShieldOff className="size-3.5" /> Deactivate</> : <><ShieldCheck className="size-3.5" /> Activate</>}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
