import Link from "next/link";
import { Leaf, Target, Eye, HeartHandshake } from "lucide-react";

export const metadata = { title: "About Us - greenWay" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tight text-[#14532D]">About greenWay</h1>
      <p className="mt-4 max-w-3xl text-lg text-gray-600">greenWay is a smart waste collection and recycling platform connecting households and businesses with professional collection operators. We make responsible disposal simple: book online, pay per kilogram for actually collected waste, and receive a recycling summary for every completed pickup.</p>
      <img src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1400&q=70" alt="Planting a green future" className="mt-8 h-72 w-full rounded-3xl object-cover sm:h-96" />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          { icon: Target, title: "Our mission", text: "To divert as much waste as possible from landfill by making collection and recycling effortless, transparent and fairly priced." },
          { icon: Eye, title: "Our vision", text: "Cleaner neighbourhoods where every household can see - and prove - its recycling contribution." },
          { icon: HeartHandshake, title: "Our promise", text: "No hidden fees. Final prices are calculated from actual collected weights at published per-kilogram rates." },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-green-100 bg-white p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]"><c.icon className="size-6" /></span>
            <h2 className="mt-4 font-bold text-[#14532D]">{c.title}</h2>
            <p className="mt-2 text-sm text-gray-600">{c.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 rounded-3xl bg-[#14532D] p-8 text-white sm:p-10">
        <h2 className="text-2xl font-bold">How we operate</h2>
        <p className="mt-3 max-w-3xl text-green-100/85">Customers request pickups with estimated weights. Our admin team assigns a verified operator, who confirms a pickup time, records actual weights, and calculates your final fee automatically. After secure online payment, the operator sorts recyclable from non-recyclable waste and processes it at a recycling center - completing the loop from your doorstep back into production.</p>
        <Link href="/register" className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-semibold text-[#14532D] hover:bg-[#DCFCE7]">Join greenWay</Link>
      </div>
    </div>
  );
}
