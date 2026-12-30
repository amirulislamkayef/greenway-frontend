"use client";
export default function ErrorPage({ error, reset }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-[#14532D]">Something went wrong</h1>
      <p className="mt-2 text-gray-600">{error?.message || "An unexpected error occurred."}</p>
      <button onClick={reset} className="mt-6 rounded-xl bg-[#15803D] px-5 py-3 font-semibold text-white hover:bg-[#14532D]">Try again</button>
    </div>
  );
}
