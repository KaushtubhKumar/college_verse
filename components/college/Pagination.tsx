"use client";
import { useRouter, useSearchParams } from "next/navigation";

interface Props { page: number; totalPages: number; }

export default function Pagination({ page, totalPages }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function goTo(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(p));
    router.push(`/?${params.toString()}`);
  }

  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i + 1;
    if (page <= 4) return i + 1;
    if (page >= totalPages - 3) return totalPages - 6 + i;
    return page - 3 + i;
  });

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button onClick={() => goTo(page - 1)} disabled={page <= 1} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">← Prev</button>
      {pages.map((p) => (
        <button key={p} onClick={() => goTo(p)} className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${p === page ? "bg-indigo-700 text-white" : "border border-gray-200 text-gray-700 hover:bg-gray-50"}`}>{p}</button>
      ))}
      <button onClick={() => goTo(page + 1)} disabled={page >= totalPages} className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next →</button>
    </div>
  );
}
