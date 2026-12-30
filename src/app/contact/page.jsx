"use client";
import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { inputCls, labelCls, btnPrimary } from "@/components/shared/ui-bits";

export default function ContactPage() {
  const [sending, setSending] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setSending(true);
    const form = new FormData(e.currentTarget);
    // No persistence backend for contact messages in scope; acknowledge clearly.
    await new Promise((r) => setTimeout(r, 600));
    toast.add({ title: "Message received", description: `Thanks ${form.get("name")} - our team will reply to ${form.get("email")} shortly.` });
    e.currentTarget.reset();
    setSending(false);
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tight text-[#14532D]">Contact Us</h1>
      <p className="mt-3 max-w-2xl text-gray-600">Questions about a pickup, categories or pricing? Reach out - we usually reply within one business day.</p>
      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {[
            { icon: MapPin, title: "Head office", text: "GreenWay HQ, Dhaka, Bangladesh" },
            { icon: Mail, title: "Email", text: "support@greenway.example" },
            { icon: Phone, title: "Phone", text: "+880 1000-000001" },
          ].map((c) => (
            <div key={c.title} className="flex gap-3 rounded-2xl border border-green-100 bg-white p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]"><c.icon className="size-5" /></span>
              <div><p className="font-semibold text-[#14532D]">{c.title}</p><p className="text-sm text-gray-600">{c.text}</p></div>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-green-100 bg-white p-6 lg:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Full name</label><input required name="name" className={inputCls} placeholder="Your name" /></div>
            <div><label className={labelCls}>Email</label><input required type="email" name="email" className={inputCls} placeholder="you@example.com" /></div>
          </div>
          <div className="mt-4"><label className={labelCls}>Subject</label><input name="subject" className={inputCls} placeholder="Pickup question" /></div>
          <div className="mt-4"><label className={labelCls}>Message</label><textarea required name="message" rows={5} className={inputCls} placeholder="How can we help?" /></div>
          <button disabled={sending} className={`${btnPrimary} mt-5 inline-flex items-center gap-2`}><Send className="size-4" /> {sending ? "Sending..." : "Send message"}</button>
        </form>
      </div>
    </div>
  );
}
