import Link from "next/link";
import { ArrowRight, Recycle, Truck, CreditCard, ClipboardList } from "lucide-react";

export const instant = false;
export const metadata = { title: "Services - greenWay" };

async function getCategories() {
  try {
    const base = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";
    const res = await fetch(`${base}/api/categories/public`, { cache: "no-store" });
    const json = await res.json().catch(() => null);
    return json?.data || [];
  } catch { return []; }
}

export default async function ServicesPage() {
  const { connection } = await import("next/server");
  await connection();
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tight text-[#14532D]">Our Services</h1>
      <p className="mt-3 max-w-2xl text-gray-600">greenWay provides scheduled household and business waste collection, transparent per-kilogram pricing, secure online payment, and verified recycling processing for every collected load.</p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          { icon: Truck, title: "Scheduled Collection", text: "Book a pickup, get an assigned operator, and choose a confirmed time slot that suits you." },
          { icon: CreditCard, title: "Pay Per Kilogram", text: "Final fees are calculated automatically from actual collected weights at published rates - pay securely online." },
          { icon: Recycle, title: "Sorting & Recycling", text: "Operators record recyclable and non-recyclable weights and process waste at partner recycling centers." },
        ].map((s) => (
          <div key={s.title} className="rounded-2xl border border-green-100 bg-white p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#15803D] text-white"><s.icon className="size-6" /></span>
            <h2 className="mt-4 text-lg font-bold text-[#14532D]">{s.title}</h2>
            <p className="mt-2 text-sm text-gray-600">{s.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#14532D]">Collection services by category</h2>
        <Link href="/dashboard/request-pickup" className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 font-semibold text-white hover:bg-[#14532D]">Request Pickup <ArrowRight className="size-4" /></Link>
      </div>
      {categories.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-green-200 bg-white p-10 text-center text-gray-500">Service categories are being updated. Please check back shortly.</div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
              {c.image ? <img src={c.image} alt={c.name} className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center bg-[#DCFCE7]"><ClipboardList className="size-12 text-[#15803D]" /></div>}
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#14532D]">{c.name} collection</h3>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">${Number(c.pricePerKg).toFixed(2)}/kg</span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-gray-600">{c.description}</p>
                <Link href="/waste-categories" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#15803D] hover:underline">See accepted items <ArrowRight className="size-4" /></Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
