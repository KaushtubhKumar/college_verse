"use client";
import { useCompareStore } from "@/stores/compare.store";
import Link from "next/link";

export default function CompareBar() {
  const { colleges, removeCollege, clear } = useCompareStore();

  if (colleges.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-semibold text-gray-700">Compare ({colleges.length}/3):</span>
          {colleges.map((c) => (
            <div key={c.id} className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 rounded-full px-3 py-1">
              <span className="text-sm text-indigo-800 font-medium max-w-32 truncate">{c.name}</span>
              <button onClick={() => removeCollege(c.id)} className="text-indigo-400 hover:text-indigo-700 text-base leading-none">×</button>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button onClick={clear} className="text-sm text-gray-500 hover:text-red-600 transition-colors">Clear</button>
          <Link
            href={`/compare?ids=${colleges.map((c) => c.id).join(",")}`}
            className="bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-colors"
          >
            Compare Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
