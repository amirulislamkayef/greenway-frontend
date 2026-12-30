"use client";
import Link from "next/link";
import { useState } from "react";
import { Leaf, Menu, X, LayoutDashboard, User, LogOut, ChevronDown } from "lucide-react";
import { useSession, signOut, clearAccessToken } from "@/lib/auth-client";
import { dashboardForRole } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    await signOut();
    clearAccessToken();
    toast.add({ title: "Logged out", description: "You have been signed out." });
    router.push("/");
    router.refresh();
  }

  const dashboardHref = user ? dashboardForRole(user.role) : "/login";
  const profileHref = user?.role === "admin" ? "/admin/dashboard" : user?.role === "operator" ? "/operator/dashboard" : "/dashboard/profile";

  return (
    <header className="sticky top-0 z-40 border-b border-green-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#15803D] text-white"><Leaf className="size-5" /></span>
          <span className="text-xl font-bold tracking-tight text-[#14532D]">green<span className="text-[#15803D]">Way</span></span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {LINKS.map((l) => <Link key={l.href} href={l.href} className="text-sm font-medium text-gray-700 hover:text-[#15803D]">{l.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {!isPending && !user && <>
            <Link href="/login" className="text-sm font-medium text-gray-700 hover:text-[#15803D]">Login</Link>
            <Link href="/register" className="rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D]">Register</Link>
          </>}
          {user && (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-lg border border-green-100 px-3 py-1.5 text-sm font-medium hover:bg-[#DCFCE7]">
                {user.image ? <img src={user.image} alt="" className="size-7 rounded-full object-cover" /> : <span className="flex size-7 items-center justify-center rounded-full bg-[#15803D] text-white text-xs font-bold">{(user.name || "U")[0]?.toUpperCase()}</span>}
                <span className="max-w-28 truncate">{user.name}</span><ChevronDown className="size-4" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-green-100 bg-white p-1.5 shadow-lg" onMouseLeave={() => setMenu(false)}>
                  <Link href={dashboardHref} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[#DCFCE7]"><LayoutDashboard className="size-4" /> Dashboard</Link>
                  <Link href={profileHref} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[#DCFCE7]"><User className="size-4" /> Profile</Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="size-4" /> Logout</button>
                </div>
              )}
            </div>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X className="size-6" /> : <Menu className="size-6" />}</button>
      </div>
      {open && (
        <div className="border-t border-green-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#DCFCE7]">{l.label}</Link>)}
            {!user && <>
              <Link href="/login" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#DCFCE7]">Login</Link>
              <Link href="/register" onClick={() => setOpen(false)} className="rounded-lg bg-[#15803D] px-3 py-2 text-sm font-semibold text-white">Register</Link>
            </>}
            {user && <>
              <Link href={dashboardHref} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#DCFCE7]">Dashboard</Link>
              <button onClick={handleLogout} className="text-left rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">Logout</button>
            </>}
          </div>
        </div>
      )}
    </header>
  );
}
