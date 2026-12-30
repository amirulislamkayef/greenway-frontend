"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Leaf, LayoutDashboard, ClipboardList, PlusCircle, CreditCard, User, Bell, LogOut, Menu, X, Recycle, MapPin, Shapes, Users, Building2 } from "lucide-react";
import { useSession, signOut, clearAccessToken } from "@/lib/auth-client";
import { api, dashboardForRole } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { formatDate } from "@/lib/api";

const NAV = {
  customer: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/request-pickup", label: "Request Pickup", icon: PlusCircle },
    { href: "/dashboard/requests", label: "My Requests", icon: ClipboardList },
    { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  operator: [
    { href: "/operator/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/operator/requests", label: "Assigned Requests", icon: ClipboardList },
    { href: "/operator/recycling", label: "Recycling", icon: Recycle },
    { href: "/operator/notifications", label: "Notifications", icon: Bell },
    { href: "/operator/profile", label: "Profile", icon: User },
  ],
  admin: [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/requests", label: "Collection Requests", icon: ClipboardList },
    { href: "/admin/categories", label: "Waste Categories", icon: Shapes },
    { href: "/admin/areas", label: "Service Areas", icon: MapPin },
    { href: "/admin/operators", label: "Operators", icon: Users },
    { href: "/admin/centers", label: "Recycling Centers", icon: Building2 },
    { href: "/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/admin/notifications", label: "Notifications", icon: Bell },
  ],
};

export default function DashboardShell({ expectedRole, children }) {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [loadingMe, setLoadingMe] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifs, setNotifs] = useState([]);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace("/login"); return; }
    api.get("/api/auth/me").then((u) => {
      setMe(u);
      if (u.role !== expectedRole) router.replace(dashboardForRole(u.role));
    }).catch(() => router.replace("/login")).finally(() => setLoadingMe(false));
  }, [isPending, session, expectedRole, router]);

  useEffect(() => {
    if (!me) return;
    api.get("/api/notifications/unread-count").then((d) => setUnread(d.count)).catch(() => {});
  }, [me, pathname]);

  async function toggleNotifs() {
    const next = !showNotifs;
    setShowNotifs(next);
    if (next) {
      try {
        const list = await api.get("/api/notifications");
        setNotifs(list);
        await api.patch("/api/notifications/read-all");
        setUnread(0);
      } catch {}
    }
  }

  async function handleLogout() {
    await signOut(); clearAccessToken();
    toast.add({ title: "Logged out" });
    router.push("/"); router.refresh();
  }

  if (isPending || loadingMe || !me || me.role !== expectedRole) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="h-8 w-56 animate-pulse rounded bg-green-100" />
        <div className="mt-6 space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 animate-pulse rounded-2xl bg-green-100/70" />)}</div>
        <p className="mt-4 text-center text-sm text-gray-500">Loading your dashboard...</p>
      </div>
    );
  }

  const items = NAV[me.role] || NAV.customer;

  return (
    <div className="mx-auto flex max-w-7xl gap-0 px-0 sm:px-4 lg:px-6 lg:py-6">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-64 shrink-0 flex-col rounded-2xl border border-green-100 bg-white p-4 lg:flex">
        <div className="flex items-center gap-2 px-2 py-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#15803D] text-white"><Leaf className="size-5" /></span>
          <div>
            <p className="font-bold leading-tight text-[#14532D]">greenWay</p>
            <p className="text-xs capitalize text-gray-500">{me.role} portal</p>
          </div>
        </div>
        <nav className="mt-4 flex-1 space-y-1">
          {items.map((item) => {
            const active = item.href === "/dashboard" || item.href === "/operator/dashboard" || item.href === "/admin/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active ? "bg-[#15803D] text-white" : "text-gray-700 hover:bg-[#DCFCE7]"}`}>
                <item.icon className="size-5 shrink-0" /> {item.label}
                {item.label === "Notifications" && unread > 0 && <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">{unread}</span>}
              </Link>
            );
          })}
        </nav>
        <button onClick={handleLogout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"><LogOut className="size-5" /> Logout</button>
      </aside>

      <div className="min-w-0 flex-1 px-4 py-4 lg:px-6 lg:py-0">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-green-100 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">{mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}</button>
            <div>
              <p className="font-semibold text-[#14532D]">Welcome, {me.name}</p>
              <p className="text-xs capitalize text-gray-500">{me.role} account · {me.email}</p>
            </div>
          </div>
          <div className="relative">
            <button onClick={toggleNotifs} className="relative rounded-xl border border-green-100 p-2 hover:bg-[#DCFCE7]" aria-label="Notifications">
              <Bell className="size-5" />
              {unread > 0 && <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">{unread}</span>}
            </button>
            {showNotifs && (
              <div className="absolute right-0 z-30 mt-2 w-80 rounded-2xl border border-green-100 bg-white p-2 shadow-xl">
                <p className="px-2 py-1 text-sm font-semibold">Notifications</p>
                <div className="max-h-80 overflow-y-auto">
                  {notifs.length === 0 && <p className="px-2 py-3 text-sm text-gray-500">No notifications yet.</p>}
                  {notifs.map((n) => (
                    <div key={n._id} className="rounded-lg px-2 py-2 hover:bg-[#F0FDF4]">
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-gray-600">{n.message}</p>
                      <p className="text-[11px] text-gray-400">{formatDate(n.createdAt)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        {mobileOpen && (
          <nav className="mb-4 space-y-1 rounded-2xl border border-green-100 bg-white p-3 lg:hidden">
            {items.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#DCFCE7]"><item.icon className="size-5" /> {item.label}</Link>
            ))}
            <button onClick={handleLogout} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600"><LogOut className="size-5" /> Logout</button>
          </nav>
        )}
        {children}
      </div>
    </div>
  );
}
