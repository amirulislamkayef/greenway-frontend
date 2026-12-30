"use client";
import { useEffect, useState } from "react";
import { Pencil, Trash2, Plus, Check, ImagePlus } from "lucide-react";
import { api, uploadImage, formatMoney } from "@/lib/api";
import { Skeleton, btnPrimary, btnGhost, inputCls, labelCls } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

const BLANK = { name: "", description: "", image: "", pricePerKg: "", examples: "", isActive: true };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(BLANK);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() { try { setItems(await api.get("/api/categories")); } catch (e) { toast.add({ type: "error", title: "Load failed", description: e.message }); } }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API load
    load();
  }, []);

  async function onImage(file) {
    if (!file) return;
    try { const d = await uploadImage(file); setForm((f) => ({ ...f, image: d.url })); toast.add({ title: "Image uploaded" }); }
    catch (e) { toast.add({ type: "error", title: "Upload failed", description: e.message }); }
  }

  async function submit(e) {
    e.preventDefault(); setBusy(true);
    const payload = { name: form.name, description: form.description, image: form.image, pricePerKg: Number(form.pricePerKg), isActive: form.isActive, acceptedWasteExamples: form.examples.split(",").map(s => s.trim()).filter(Boolean) };
    try {
      if (editing) { await api.put(`/api/categories/${editing}`, payload); toast.add({ title: "Category updated" }); }
      else { await api.post("/api/categories", payload); toast.add({ title: "Category created" }); }
      setForm(BLANK); setEditing(null); load();
    } catch (err) { toast.add({ type: "error", title: "Save failed", description: err.message }); }
    setBusy(false);
  }

  function startEdit(c) {
    setEditing(c._id);
    setForm({ name: c.name, description: c.description || "", image: c.image || "", pricePerKg: c.pricePerKg, examples: (c.acceptedWasteExamples || []).join(", "), isActive: c.isActive !== false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function remove(c) {
    if (!confirm(`Delete category "${c.name}"? Used categories will be deactivated instead so request history is preserved.`)) return;
    try { const d = await api.delete(`/api/categories/${c._id}`); toast.add({ title: d.deactivated ? "Category deactivated (already used in requests)" : "Category deleted" }); load(); }
    catch (e) { toast.add({ type: "error", title: "Delete failed", description: e.message }); }
  }

  const filtered = (items || []).filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Manage waste categories</h1>
      <form onSubmit={submit} className="mt-5 rounded-2xl border border-green-100 bg-white p-5">
        <h2 className="flex items-center gap-2 font-bold text-[#14532D]">{editing ? <><Pencil className="size-4" /> Edit category</> : <><Plus className="size-4" /> Create category</>}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className={labelCls}>Category name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className={labelCls}>Price per kg ($) *</label><input required type="number" min="0" step="0.01" className={inputCls} value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Description</label><textarea rows={2} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Accepted waste examples (comma separated)</label><input className={inputCls} value={form.examples} onChange={(e) => setForm({ ...form, examples: e.target.value })} placeholder="PET bottles, Plastic containers" /></div>
          <div><label className={labelCls}>Category image</label>
            {form.image && <img src={form.image} alt="" className="mb-2 h-20 w-32 rounded-lg object-cover" />}
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600"><ImagePlus className="size-4" /> Upload image<input type="file" accept="image/*" className="hidden" onChange={(e) => onImage(e.target.files?.[0])} /></label>
            <input className={`${inputCls} mt-2`} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="...or paste image URL" /></div>
          <div><label className={labelCls}>Status</label><select className={inputCls} value={form.isActive ? "active" : "inactive"} onChange={(e) => setForm({ ...form, isActive: e.target.value === "active" })}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        </div>
        <div className="mt-4 flex gap-2">
          <button disabled={busy} className={btnPrimary}>{busy ? "Saving..." : editing ? "Save changes" : "Create category"}</button>
          {editing && <button type="button" className={btnGhost} onClick={() => { setEditing(null); setForm(BLANK); }}>Cancel edit</button>}
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="font-bold text-[#14532D]">All categories ({filtered.length})</h2>
        <input className={`${inputCls} max-w-xs`} placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {!items ? <div className="mt-4"><Skeleton rows={3} /></div> : filtered.length === 0 ? <p className="mt-4 rounded-2xl bg-white p-6 text-sm text-gray-500">No categories found.</p> : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <div key={c._id} className="overflow-hidden rounded-2xl border border-green-100 bg-white">
              {c.image ? <img src={c.image} alt={c.name} className="h-36 w-full object-cover" /> : <div className="h-36 bg-[#DCFCE7]" />}
              <div className="p-4">
                <div className="flex items-center justify-between"><p className="font-bold text-[#14532D]">{c.name}</p><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.isActive ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>{c.isActive ? "Active" : "Inactive"}</span></div>
                <p className="mt-1 text-sm text-gray-500">{formatMoney(c.pricePerKg)}/kg</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => startEdit(c)} className={`${btnGhost} inline-flex items-center gap-1`}><Pencil className="size-3.5" /> Edit</button>
                  <button onClick={() => remove(c)} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100"><Trash2 className="size-3.5" /> {c.isActive ? "Delete" : "Delete"}</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
