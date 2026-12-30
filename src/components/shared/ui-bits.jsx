import Link from "next/link";

export const STATUS_STYLES = {
  REQUESTED: "bg-amber-100 text-amber-800",
  APPROVED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  SCHEDULED: "bg-violet-100 text-violet-800",
  COLLECTED: "bg-teal-100 text-teal-800",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-800",
  PAID: "bg-green-100 text-green-800",
  COMPLETED: "bg-[#15803D] text-white",
  CANCELLED: "bg-gray-200 text-gray-700",
  PROCESSED: "bg-green-100 text-green-800",
  PENDING: "bg-amber-100 text-amber-800",
  UNPAID: "bg-red-100 text-red-800",
  FAILED: "bg-red-100 text-red-800",
};

export function Badge({ value }) {
  if (!value) return <span className="text-gray-400">-</span>;
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[value] || "bg-gray-100 text-gray-700"}`}>{value.replaceAll("_", " ").toLowerCase()}</span>;
}

export function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        {Icon && <span className="flex size-9 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#14532D]"><Icon className="size-5" /></span>}
      </div>
      <p className="mt-2 text-2xl font-bold text-[#14532D]">{value ?? "-"}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-[#DCFCE7]">Previous</button>
      <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
      <button disabled={page >= totalPages} onClick={() => onChange(page + 1)} className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-[#DCFCE7]">Next</button>
    </div>
  );
}

export function EmptyState({ title, description, actionHref, actionLabel }) {
  return (
    <div className="rounded-2xl border border-dashed border-green-200 bg-white p-10 text-center">
      <p className="font-semibold text-[#14532D]">{title}</p>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      {actionHref && <Link href={actionHref} className="mt-4 inline-block rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D]">{actionLabel || "Continue"}</Link>}
    </div>
  );
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-green-100/60" />)}
    </div>
  );
}

export const btnPrimary = "rounded-lg bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-50";
export const btnGhost = "rounded-lg border border-green-200 bg-white px-4 py-2 text-sm font-medium hover:bg-[#DCFCE7] disabled:opacity-50";
export const inputCls = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#DCFCE7]";
export const labelCls = "mb-1 block text-sm font-medium text-gray-700";
