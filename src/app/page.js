import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Recycle, ClipboardList, UserCheck, Truck, CreditCard, Leaf, Trash2, Banknote, ShieldCheck, CalendarCheck, BookOpen, FlaskConical, Wine, Cog, Sprout } from "lucide-react";

async function getCategories() {
  try {
    const base = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";
    const res = await fetch(`${base}/api/categories/public`, { cache: "no-store" });
    const json = await res.json().catch(() => null);
    return json?.data || [];
  } catch { return []; }
}

const WHY = [
  { icon: CalendarCheck, title: "Easy Waste Collection", text: "Book a pickup in minutes from your dashboard - no calls, no queues." },
  { icon: Recycle, title: "Responsible Recycling", text: "Operators sort recyclable and non-recyclable waste after every paid pickup." },
  { icon: Banknote, title: "Transparent Pricing", text: "Pay per kilogram at published category rates. The final fee is calculated from actual collected weight." },
  { icon: UserCheck, title: "Professional Operators", text: "Trained, verified operators handle your waste from scheduling to processing." },
  { icon: ShieldCheck, title: "Environmental Protection", text: "Every collection is tracked, weighed and processed with an audit trail." },
  { icon: ClipboardList, title: "Convenient Online Booking", text: "Request, track, pay and review recycling summaries - all online." },
];

const STEPS = [
  { icon: ClipboardList, title: "Submit a request", text: "Choose categories and estimated weights in the pickup form." },
  { icon: UserCheck, title: "Admin assigns an operator", text: "We review your request and assign a nearby operator." },
  { icon: Truck, title: "Operator collects", text: "The operator confirms a time, collects and records actual weights." },
  { icon: CreditCard, title: "Pay the final fee", text: "Pay securely online - only for the actual collected weight." },
  { icon: Recycle, title: "Sorting & recycling", text: "Waste is sorted into recyclable and non-recyclable streams." },
  { icon: Leaf, title: "Collection completed", text: "You receive a recycling summary for your completed request." },
];

const AWARENESS = [
  { icon: FlaskConical, title: "Plastic recycling", text: "Cleaned plastic is shredded, melted and pelletised into new raw material, cutting virgin plastic demand." },
  { icon: BookOpen, title: "Paper recycling", text: "Paper fibres are pulped, cleaned and reformed - saving trees, water and energy." },
  { icon: Wine, title: "Glass recycling", text: "Glass can be recycled endlessly. Crushed cullet melts at lower temperatures than raw sand." },
  { icon: Cog, title: "Metal recycling", text: "Recycling aluminium saves about 95% of the energy of making it from ore." },
  { icon: Sprout, title: "Organic waste", text: "Food and garden waste becomes compost that enriches soil instead of landfill methane." },
  { icon: Trash2, title: "Less pollution", text: "Properly sorted waste keeps toxins and plastics out of waterways and soil." },
];

const FAQS = [
  { q: "How is my final fee calculated?", a: "The operator records the actual weight of each category at collection. Final fee = sum of (actual weight x the category price saved on your request). You only pay for what was actually collected." },
  { q: "Which waste does greenWay accept?", a: "Whatever active categories are listed on our Waste Categories page - plastic, paper, glass, metal, organic and e-waste among them. Prices per kilogram are shown for every category." },
  { q: "Can I cancel a request?", a: "Yes - customers can cancel while a request is REQUESTED, APPROVED or SCHEDULED, from the request details page." },
  { q: "What happens after I pay?", a: "The operator sorts your waste into recyclable and non-recyclable weights, processes it at a recycling center, and marks the collection completed. You can view the recycling summary on your request." },
];

async function CategorySection() {
  const { connection } = await import("next/server");
  await connection();
  const categories = await getCategories();
  return (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#14532D]">Waste categories we collect</h2>
            <p className="mt-2 text-gray-600">Live from our collection network - prices shown per kilogram.</p>
          </div>
          <Link href="/waste-categories" className="font-semibold text-[#15803D] hover:underline">View all categories</Link>
        </div>
        {categories.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-green-200 bg-white p-10 text-center text-gray-500">Categories are being updated. Please check back shortly.</div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div key={c._id} className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition hover:shadow-md">
                {c.image ? <img src={c.image} alt={c.name} className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center bg-[#DCFCE7]"><Recycle className="size-12 text-[#15803D]" /></div>}
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#14532D]">{c.name}</h3>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">${Number(c.pricePerKg).toFixed(2)}/kg</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">{c.description}</p>
                  <Link href="/waste-categories" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#15803D] hover:underline">Learn more <ArrowRight className="size-4" /></Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

  );
}

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-[#14532D]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">Building a Cleaner Tomorrow, One Collection at a Time.</h1>
            <p className="mt-5 max-w-xl text-lg text-green-100/90">Make responsible waste disposal easier with greenWay. Schedule waste collection, track your pickups, and contribute to a cleaner and greener environment.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard/request-pickup" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-[#14532D] hover:bg-[#DCFCE7]">Request Waste Pickup <ArrowRight className="size-4" /></Link>
              <Link href="/services" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10">Explore Services</Link>
            </div>
            <p className="mt-4 text-sm text-green-200/80">Transparent per-kg pricing · Verified operators · Recycling summary with every completed pickup</p>
          </div>
          <div className="relative">
            <img src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=70" alt="Sorted recycling bins" className="h-80 w-full rounded-3xl object-cover shadow-2xl lg:h-96" />
            <div className="absolute -bottom-5 left-5 rounded-2xl bg-white px-4 py-3 shadow-lg">
              <p className="text-sm font-bold text-[#14532D]">How pricing works</p>
              <p className="text-xs text-gray-500">Actual weight × category price — calculated for you</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic categories */}
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><div className="h-64 animate-pulse rounded-3xl bg-green-100/60" /></div>}>
        <CategorySection />
      </Suspense>

      {/* Why */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#14532D]">Why choose greenWay?</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <div key={w.title} className="rounded-2xl border border-green-100 bg-[#F8FAF7] p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#15803D] text-white"><w.icon className="size-6" /></span>
                <h3 className="mt-4 font-bold text-[#14532D]">{w.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#14532D]">How it works</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-green-100 bg-white p-5">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#DCFCE7] font-bold text-[#14532D]">{i + 1}</span>
              <h3 className="mt-3 text-sm font-bold text-[#14532D]">{s.title}</h3>
              <p className="mt-1.5 text-sm text-gray-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Awareness */}
      <section className="bg-[#14532D]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-white">Recycling awareness</h2>
          <p className="mt-2 max-w-2xl text-green-100/80">Small sorting habits make a big difference. Here is what happens to the waste you hand over.</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {AWARENESS.map((a) => (
              <div key={a.title} className="rounded-2xl bg-white/10 p-6 text-white">
                <a.icon className="size-8 text-green-300" />
                <h3 className="mt-3 font-bold">{a.title}</h3>
                <p className="mt-2 text-sm text-green-100/85">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact + FAQ */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-[#14532D]">Why recycling matters</h2>
          <p className="mt-3 text-gray-600">Recycling one aluminium can saves enough energy to run a TV for three hours. Recycling paper saves trees and roughly 40% of the energy of virgin paper. Every kilogram you sort with greenWay is weighed, recorded and processed - your own dashboard shows your personal collected weight and recycling summary.</p>
          <ul className="mt-5 space-y-2 text-sm text-gray-700">
            <li className="flex gap-2"><Recycle className="mt-0.5 size-4 shrink-0 text-[#15803D]" /> Less landfill, less methane, cleaner neighbourhoods.</li>
            <li className="flex gap-2"><Recycle className="mt-0.5 size-4 shrink-0 text-[#15803D]" /> Sorted waste becomes raw material for new products.</li>
            <li className="flex gap-2"><Recycle className="mt-0.5 size-4 shrink-0 text-[#15803D]" /> Transparent records you can review any time.</li>
          </ul>
          <Link href="/about" className="mt-6 inline-block rounded-xl bg-[#15803D] px-5 py-3 font-semibold text-white hover:bg-[#14532D]">More about greenWay</Link>
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-[#14532D]">Frequently asked questions</h2>
          <div className="mt-5 space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="rounded-2xl border border-green-100 bg-white p-4">
                <summary className="cursor-pointer font-semibold text-[#14532D]">{f.q}</summary>
                <p className="mt-2 text-sm text-gray-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#DCFCE7] px-6 py-10 text-center sm:px-10">
          <h2 className="text-2xl font-bold text-[#14532D] sm:text-3xl">Join our green community</h2>
          <p className="mx-auto mt-2 max-w-xl text-gray-600">Register free, book your first pickup, and see your recycling impact grow request by request.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="rounded-xl bg-[#15803D] px-5 py-3 font-semibold text-white hover:bg-[#14532D]">Create free account</Link>
            <Link href="/services" className="rounded-xl border border-[#15803D] bg-white px-5 py-3 font-semibold text-[#14532D] hover:bg-white/70">Explore services</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
