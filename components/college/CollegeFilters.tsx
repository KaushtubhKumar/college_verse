"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

const STATES = [
  "Andhra Pradesh","Bihar","Delhi","Gujarat","Haryana","Karnataka","Kerala",
  "Madhya Pradesh","Maharashtra","Odisha","Punjab","Rajasthan","Tamil Nadu",
  "Telangana","Uttar Pradesh","West Bengal",
];

const SORT_OPTIONS = [
  { value: "rating", label: "Top Rated" },
  { value: "nirfRank", label: "NIRF Rank" },
  { value: "feesMin", label: "Fees: Low to High" },
  { value: "feesMax", label: "Fees: High to Low" },
  { value: "name", label: "Name A–Z" },
];

const FEES_OPTIONS = [
  { value: "", label: "Any fees" },
  { value: "50000", label: "Under ₹50K" },
  { value: "100000", label: "Under ₹1L" },
  { value: "200000", label: "Under ₹2L" },
  { value: "400000", label: "Under ₹4L" },
  { value: "600000", label: "Under ₹6L" },
];

export default function CollegeFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const updateParam = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    startTransition(() => {
      router.push(`/?${params.toString()}`);
    });
  }, [router, searchParams]);

  const clearAll = () => {
    startTransition(() => router.push("/"));
  };

  const hasFilters = searchParams.get("state") || searchParams.get("type") || searchParams.get("feesMax");

  return (
    <div className={`flex flex-wrap gap-3 items-center ${isPending ? "opacity-60 pointer-events-none" : ""}`}>
      {/* Type */}
      <select
        value={searchParams.get("type") || ""}
        onChange={(e) => updateParam("type", e.target.value)}
        className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
      >
        <option value="">All Types</option>
        <option value="PUBLIC">Government</option>
        <option value="PRIVATE">Private</option>
        <option value="DEEMED">Deemed</option>
      </select>

      {/* State */}
      <select
        value={searchParams.get("state") || ""}
        onChange={(e) => updateParam("state", e.target.value)}
        className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
      >
        <option value="">All States</option>
        {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {/* Fees */}
      <select
        value={searchParams.get("feesMax") || ""}
        onChange={(e) => updateParam("feesMax", e.target.value)}
        className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
      >
        {FEES_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {/* Sort */}
      <select
        value={searchParams.get("sort") || "rating"}
        onChange={(e) => updateParam("sort", e.target.value)}
        className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
      >
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {hasFilters && (
        <button onClick={clearAll} className="text-sm text-gray-500 hover:text-red-600 px-3 py-2 rounded-xl hover:bg-red-50 transition-colors border border-transparent hover:border-red-200">
          ✕ Clear filters
        </button>
      )}
    </div>
  );
}
