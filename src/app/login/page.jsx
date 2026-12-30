"use client";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Leaf, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { signIn, useSession } from "@/lib/auth-client";
import { dashboardForRole } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { inputCls, labelCls, btnPrimary } from "@/components/shared/ui-bits";
import { useEffect } from "react";

function LoginForm() {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user) router.replace(dashboardForRole(session.user.role));
  }, [session, router]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const { data, error } = await signIn.email({ email: form.get("email"), password: form.get("password") });
    setLoading(false);
    if (error) { toast.add({ type: "error", title: "Login failed", description: error.message || "Check your email and password." }); return; }
    toast.add({ title: "Welcome back", description: "Login successful." });
    const dest = params.get("redirect") || dashboardForRole(data?.user?.role);
    router.push(dest.startsWith("/") ? dest : dashboardForRole(data?.user?.role));
    router.refresh();
  }

  async function google() {
    await signIn.social({ provider: "google", callbackURL: "/auth-redirect" });
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <form onSubmit={handleLogin} className="w-full rounded-3xl border border-green-100 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2"><span className="flex size-10 items-center justify-center rounded-xl bg-[#15803D] text-white"><Leaf className="size-5" /></span><h1 className="text-2xl font-bold text-[#14532D]">Welcome back</h1></div>
        <p className="mt-2 text-sm text-gray-500">Login to your greenWay account.</p>
        <div className="mt-6"><label className={labelCls}>Email address</label>
          <div className="relative"><Mail className="absolute left-3 top-2.5 size-4 text-gray-400" /><input required type="email" name="email" className={`${inputCls} pl-9`} placeholder="you@example.com" /></div></div>
        <div className="mt-4"><label className={labelCls}>Password</label>
          <div className="relative"><Lock className="absolute left-3 top-2.5 size-4 text-gray-400" /><input required type="password" name="password" className={`${inputCls} pl-9 pr-9`} placeholder="Your password" />{/* password visibility toggled below */}
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-gray-400" aria-label="Toggle password visibility">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
          {show && <p className="mt-1 text-xs text-gray-400">Password visibility is on in your browser controls.</p>}</div>
        <button disabled={loading} className={`${btnPrimary} mt-6 w-full py-2.5`}>{loading ? "Logging in..." : "Login"}</button>
        <button type="button" onClick={google} className="mt-3 w-full rounded-lg border border-gray-300 py-2.5 text-sm font-semibold hover:bg-gray-50">Continue with Google</button>
        <p className="mt-5 text-center text-sm text-gray-500">No account? <Link href="/register" className="font-semibold text-[#15803D] hover:underline">Register</Link></p>
        <div className="mt-4 rounded-xl bg-[#DCFCE7] p-3 text-xs text-[#14532D]">Demo accounts: admin@greenway.example · operator@greenway.example · customer@greenway.example (see README for passwords)</div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
