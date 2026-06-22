"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatFees, formatPackage } from "@/lib/utils";
import type { College } from "@/types";

interface CompareCollege extends College {
  courses: NonNullable<College["courses"]>;
  placement: NonNullable<College["placement"]> | null;
}

const ROW_DEFS = [
  { label: "Type", key: (c: CompareCollege) => c.type },
  { label: "Location", key: (c: CompareCollege) => c.location },
  { label: "Established", key: (c: CompareCollege) => c.established ? String(c.established) : "—" },
  { label: "NAAC Grade", key: (c: CompareCollege) => c.naacGrade || "—" },
  { label: "NIRF Rank", key: (c: CompareCollege) => c.nirfRank ? `#${c.nirfRank}` : "—" },
  { label: "Rating", key: (c: CompareCollege) => `${c.rating.toFixed(1)} ★` },
  { label: "Fees (min/yr)", key: (c: CompareCollege) => formatFees(c.feesMin) },
  { label: "Fees (max/yr)", key: (c: CompareCollege) => formatFees(c.feesMax) },
  { label: "Avg Package", key: (c: CompareCollege) => c.placement ? formatPackage(c.placement.avgPackage) : "—" },
  { label: "Highest Package", key: (c: CompareCollege) => c.placement ? formatPackage(c.placement.highestPackage) : "—" },
  { label: "Placement Rate", key: (c: CompareCollege) => c.placement ? `${c.placement.placementRate}%` : "—" },
  { label: "Courses Offered", key: (c: CompareCollege) => String(c.courses.length) },
];

const SECTION_LABELS = [0, 4, 6, 8];

export default function ComparePage() {
  const searchParams = useSearchParams();
  const ids = (searchParams.get("ids") || "").split(",").filter(Boolean).slice(0, 3);
  const [colleges, setColleges] = useState<CompareCollege[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ids.length) { setLoading(false); return; }
    fetch(`/api/compare?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then((d) => setColleges(d.colleges || []))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  if (!ids.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">⚖️</p>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Nothing to compare yet</h1>
        <p className="text-gray-500 mb-6">Add colleges to compare from the listings page.</p>
        <Link href="/" className="bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-800 transition-colors">Browse Colleges</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-64 bg-gray-200 rounded-2xl" />)}
          </div>
        </div>
      </div>
    );
  }

  const col = colleges.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Compare Colleges</h1>
        <Link href="/" className="text-sm text-indigo-700 hover:underline">← Add more</Link>
      </div>

      {/* College headers */}
      <div className={`grid gap-4 mb-6`} style={{ gridTemplateColumns: `200px repeat(${col}, 1fr)` }}>
        <div />
        {colleges.map((c) => (
          <div key={c.id} className="bg-gradient-to-br from-indigo-700 to-blue-600 text-white rounded-2xl p-5 text-center">
            <h2 className="font-bold text-base leading-snug mb-2">{c.name}</h2>
            <p className="text-blue-200 text-xs mb-3">{c.location}</p>
            <Link href={`/college/${c.slug}`} className="inline-block text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full transition-colors">View details →</Link>
          </div>
        ))}
      </div>

      {/* Comparison rows */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {ROW_DEFS.map((row, i) => {
          const sectionStart = SECTION_LABELS.includes(i);
          const sectionTitles: Record<number, string> = { 0: "General", 4: "Ratings", 6: "Fees", 8: "Placements" };
          return (
            <div key={row.label}>
              {sectionStart && (
                <div className="bg-gray-50 border-b border-t border-gray-100 px-5 py-2">
                  <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">{sectionTitles[i]}</span>
                </div>
              )}
              <div
                className={`grid items-center border-b border-gray-100 last:border-0 hover:bg-indigo-50/30 transition-colors`}
                style={{ gridTemplateColumns: `200px repeat(${col}, 1fr)` }}
              >
                <div className="px-5 py-3.5">
                  <span className="text-sm text-gray-600 font-medium">{row.label}</span>
                </div>
                {colleges.map((c) => {
                  const val = row.key(c);
                  return (
                    <div key={c.id} className="px-4 py-3.5 text-center border-l border-gray-100">
                      <span className="text-sm font-semibold text-gray-900">{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recruiters comparison */}
      <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Top Recruiters</h3>
        <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${col}, 1fr)` }}>
          {colleges.map((c) => {
            const rs = c.placement?.topRecruiters ? JSON.parse(c.placement.topRecruiters) as string[] : [];
            return (
              <div key={c.id}>
                <p className="text-sm font-semibold text-gray-700 mb-2 truncate">{c.name.split(" ").slice(0, 3).join(" ")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {rs.map((r) => (
                    <span key={r} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">{r}</span>
                  ))}
                  {rs.length === 0 && <span className="text-xs text-gray-400">—</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
