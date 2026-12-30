"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Leaf, Mail, Lock, User, Phone } from "lucide-react";
import { signUp, signIn, useSession } from "@/lib/auth-client";
import { dashboardForRole } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { inputCls, labelCls, btnPrimary } from "@/components/shared/ui-bits";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => { if (session?.user) router.replace(dashboardForRole(session.user.role)); }, [session, router]);

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const password = form.get("password");
    if (String(password).length < 8) { setLoading(false); toast.add({ type: "error", title: "Weak password", description: "Password must be at least 8 characters." }); return; }
    const { data, error } = await signUp.email({
      name: form.get("name"), email: form.get("email"), password,
      phone: form.get("phone"),
    });
    if (error) { setLoading(false); toast.add({ type: "error", title: "Registration failed", description: error.message || "Please try again." }); return; }
    toast.add({ title: "Account created", description: "Welcome to greenWay!" });
    router.push(data?.user?.role ? dashboardForRole(data.user.role) : "/dashboard");
    router.refresh();
    setLoading(false);
  }
  async function google() { await signIn.social({ provider: "google", callbackURL: "/auth-redirect" }); }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <form onSubmit={handleRegister} className="w-full rounded-3xl border border-green-100 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2"><span className="flex size-10 items-center justify-center rounded-xl bg-[#15803D] text-white"><Leaf className="size-5" /></span><h1 className="text-2xl font-bold text-[#14532D]">Create account</h1></div>
        <p className="mt-2 text-sm text-gray-500">Register as a customer to request waste pickups.</p>
        <div className="mt-6"><label className={labelCls}>Full name</label>
          <div className="relative"><User className="absolute left-3 top-2.5 size-4 text-gray-400" /><input required name="name" className={`${inputCls} pl-9`} placeholder="Your full name" /></div></div>
        <div className="mt-4"><label className={labelCls}>Email address</label>
          <div className="relative"><Mail className="absolute left-3 top-2.5 size-4 text-gray-400" /><input required type="email" name="email" className={`${inputCls} pl-9`} placeholder="you@example.com" /></div></div>
        <div className="mt-4"><label className={labelCls}>Phone number</label>
          <div className="relative"><Phone className="absolute left-3 top-2.5 size-4 text-gray-400" /><input required name="phone" className={`${inputCls} pl-9`} placeholder="+880 1XXX-XXXXXX" /></div></div>
        <div className="mt-4"><label className={labelCls}>Password</label>
          <div className="relative"><Lock className="absolute left-3 top-2.5 size-4 text-gray-400" /><input required type="password" name="password" className={`${inputCls} pl-9`} placeholder="At least 8 characters" /></div></div>
        <button disabled={loading} className={`${btnPrimary} mt-6 w-full py-2.5`}>{loading ? "Creating account..." : "Register"}</button>
        <button type="button" onClick={google} className="mt-3 w-full rounded-lg border border-gray-300 py-2.5 text-sm font-semibold hover:bg-gray-50">Continue with Google</button>
        <p className="mt-5 text-center text-sm text-gray-500">Already registered? <Link href="/login" className="font-semibold text-[#15803D] hover:underline">Login</Link></p>
      </form>
    </div>
  );
}
