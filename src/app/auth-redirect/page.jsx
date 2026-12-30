"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { api, dashboardForRole } from "@/lib/api";

export default function AuthRedirectPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace("/login"); return; }
    api.get("/api/auth/me").then((me) => router.replace(dashboardForRole(me.role))).catch(() => router.replace(dashboardForRole(session.user.role)));
  }, [isPending, session, router]);
  return <div className="mx-auto max-w-md px-4 py-24 text-center"><p className="font-semibold text-[#14532D]">Signing you in...</p><div className="mx-auto mt-4 h-2 w-40 animate-pulse rounded bg-green-100" /></div>;
}
