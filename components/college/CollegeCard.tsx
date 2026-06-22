"use client";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCompareStore } from "@/stores/compare.store";
import { formatFees, formatPackage, cn } from "@/lib/utils";
import type { College } from "@/types";

interface Props {
  college: College;
  savedIds?: string[];
  onSaveToggle?: (id: string, saved: boolean) => void;
}

const TYPE_COLOR: Record<string, string> = {
  PUBLIC: "bg-green-100 text-green-800",
  PRIVATE: "bg-purple-100 text-purple-800",
  DEEMED: "bg-amber-100 text-amber-800",
};

export default function CollegeCard({ college, savedIds = [], onSaveToggle }: Props) {
  const { data: session } = useSession();
  const router = useRouter();
  const { addCollege, removeCollege, isInCompare } = useCompareStore();
  const [saving, setSaving] = useState(false);

  const isSaved = savedIds.includes(college.id);
  const inCompare = isInCompare(college.id);

  async function handleSave(e: React.MouseEvent) {
    e.preventDefault();
    if (!session) { router.push("/login"); return; }
    setSaving(true);
    try {
      if (isSaved) {
        await fetch(`/api/saved/${college.id}`, { method: "DELETE" });
        onSaveToggle?.(college.id, false);
      } else {
        await fetch("/api/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ collegeId: college.id }),
        });
        onSaveToggle?.(college.id, true);
      }
    } finally {
      setSaving(false);
    }
  }

  function handleCompare(e: React.MouseEvent) {
    e.preventDefault();
    if (inCompare) {
      removeCollege(college.id);
    } else {
      addCollege({ id: college.id, name: college.name, slug: college.slug });
    }
  }

  const recruiters = college.placement?.topRecruiters
    ? (JSON.parse(college.placement.topRecruiters) as string[]).slice(0, 3)
    : [];

  return (
    <Link href={`/college/${college.slug}`} className="group block">
      <div className="bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 px-5 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-base leading-snug group-hover:text-indigo-700 transition-colors line-clamp-2">{college.name}</h3>
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {college.location}
              </p>
            </div>
            <button onClick={handleSave} disabled={saving} className="p-2 rounded-full hover:bg-white/80 transition-colors flex-shrink-0" title={isSaved ? "Remove from saved" : "Save college"}>
              <svg className={cn("w-5 h-5 transition-colors", isSaved ? "fill-red-500 stroke-red-500" : "fill-none stroke-gray-400 hover:stroke-red-400")} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </button>
          </div>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", TYPE_COLOR[college.type])}>{college.type}</span>
            {college.naacGrade && <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">NAAC {college.naacGrade}</span>}
            {college.nirfRank && <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">NIRF #{college.nirfRank}</span>}
          </div>
        </div>

        {/* Stats */}
        <div className="px-5 py-4 grid grid-cols-3 gap-3 border-b border-gray-100">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <svg className="w-3.5 h-3.5 text-amber-400 fill-amber-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
              <span className="text-sm font-bold text-gray-900">{college.rating.toFixed(1)}</span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">{college.totalRatings.toLocaleString()} reviews</p>
          </div>
          <div className="text-center border-x border-gray-100">
            <p className="text-sm font-bold text-gray-900">{formatFees(college.feesMin)}</p>
            <p className="text-xs text-gray-400 mt-0.5">Fees/year</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-gray-900">
              {college.placement ? formatPackage(college.placement.avgPackage) : "—"}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Avg package</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex gap-1 flex-wrap">
            {recruiters.map((r) => (
              <span key={r} className="text-xs bg-gray-50 text-gray-500 border border-gray-200 px-2 py-0.5 rounded-full">{r}</span>
            ))}
          </div>
          <button
            onClick={handleCompare}
            className={cn("text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors flex-shrink-0",
              inCompare
                ? "bg-indigo-700 text-white border-indigo-700"
                : "border-indigo-300 text-indigo-700 hover:bg-indigo-50"
            )}
          >
            {inCompare ? "✓ Compare" : "+ Compare"}
          </button>
        </div>
      </div>
    </Link>
  );
}
