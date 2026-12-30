import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-bold text-[#14532D]">404</p>
      <h1 className="mt-3 text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-gray-600">The page you are looking for does not exist or has moved.</p>
      <Link href="/" className="mt-6 inline-block rounded-xl bg-[#15803D] px-5 py-3 font-semibold text-white hover:bg-[#14532D]">Go home</Link>
    </div>
  );
}
