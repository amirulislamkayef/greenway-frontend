import Link from "next/link";
import { Leaf, Mail, Phone, MapPin, Globe, AtSign, Share2, Rss } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#14532D] text-green-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-white text-[#14532D]"><Leaf className="size-5" /></span>
            <span className="text-xl font-bold">greenWay</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-green-100/80">Smart waste collection and recycling for households and businesses. Schedule pickups, track collections, pay transparently per kilogram.</p>
          <div className="mt-4 flex gap-3">
            {[Globe, AtSign, Share2, Rss].map((Icon, i) => (
              <a key={i} href="#" aria-label="Social link" className="flex size-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"><Icon className="size-4" /></a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-semibold">Quick Links</h3>
          <ul className="mt-4 space-y-2 text-sm text-green-100/80">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/services" className="hover:text-white">Services</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold">Waste Categories</h3>
          <ul className="mt-4 space-y-2 text-sm text-green-100/80">
            <li><Link href="/waste-categories" className="hover:text-white">Plastic</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">Paper &amp; Cardboard</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">Glass &amp; Metal</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">Organic Waste</Link></li>
            <li><Link href="/waste-categories" className="hover:text-white">E-Waste</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-green-100/80">
            <li className="flex gap-2"><MapPin className="size-4 shrink-0" /> GreenWay HQ, Dhaka, Bangladesh</li>
            <li className="flex gap-2"><Mail className="size-4 shrink-0" /> support@greenway.example</li>
            <li className="flex gap-2"><Phone className="size-4 shrink-0" /> +880 1000-000001</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-green-100/70 sm:px-6 lg:px-8">
          <span>© 2026 greenWay. All rights reserved.</span>
          <span className="flex gap-4"><a href="#" className="hover:text-white">Privacy Policy</a><a href="#" className="hover:text-white">Terms &amp; Conditions</a></span>
        </div>
      </div>
    </footer>
  );
}
