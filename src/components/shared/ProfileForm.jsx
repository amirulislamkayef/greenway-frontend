"use client";
import { useEffect, useState } from "react";
import { api, uploadImage } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { inputCls, labelCls, btnPrimary } from "@/components/shared/ui-bits";
import { useSession } from "@/lib/auth-client";

export default function ProfileForm() {
  const { data: session } = useSession();
  const [form, setForm] = useState({ name: "", phone: "", address: "", image: "" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get("/api/auth/me").then((me) => setForm({ name: me.name || "", phone: me.phone || "", address: me.address || "", image: me.image || "" })).catch(() => {});
  }, []);

  async function save(e) {
    e.preventDefault(); setSaving(true);
    try { const me = await api.patch("/api/auth/me", form); setForm({ name: me.name, phone: me.phone, address: me.address, image: me.image }); toast.add({ title: "Profile updated" }); }
    catch (err) { toast.add({ type: "error", title: "Update failed", description: err.message }); }
    setSaving(false);
  }
  async function onImage(e) {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try { const d = await uploadImage(file); setForm((f) => ({ ...f, image: d.url })); toast.add({ title: "Image uploaded", description: "Save your profile to keep it." }); }
    catch (err) { toast.add({ type: "error", title: "Upload failed", description: err.message }); }
    setUploading(false);
  }

  return (
    <form onSubmit={save} className="max-w-xl rounded-2xl border border-green-100 bg-white p-6">
      <div className="flex items-center gap-4">
        {form.image ? <img src={form.image} alt="" className="size-16 rounded-full object-cover" /> : <span className="flex size-16 items-center justify-center rounded-full bg-[#DCFCE7] text-xl font-bold text-[#14532D]">{(form.name || session?.user?.name || "U")[0]?.toUpperCase()}</span>}
        <div>
          <label className={labelCls}>Profile image</label>
          <input type="file" accept="image/*" onChange={onImage} className="text-sm" />
          <p className="text-xs text-gray-400">{uploading ? "Uploading..." : "JPG, PNG or WebP up to 5MB"}</p>
        </div>
      </div>
      <div className="mt-5"><label className={labelCls}>Full name</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div className="mt-4"><label className={labelCls}>Email</label><input disabled className={`${inputCls} bg-gray-50 text-gray-500`} value={session?.user?.email || ""} /></div>
      <div className="mt-4"><label className={labelCls}>Phone number</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
      <div className="mt-4"><label className={labelCls}>Address</label><textarea rows={3} className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
      <button disabled={saving || uploading} className={`${btnPrimary} mt-5`}>{saving ? "Saving..." : "Save changes"}</button>
    </form>
  );
}
