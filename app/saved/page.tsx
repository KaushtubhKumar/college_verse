"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import CollegeCard from "@/components/college/CollegeCard";
import type { College } from "@/types";

export default function SavedPage() {
  const { data: session, status } = useSession();
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/saved")
      .then((r) => r.json())
      .then((d) => {
        setColleges(d.colleges || []);
        setSavedIds((d.colleges || []).map((c: College) => c.id));
      })
      .finally(() => setLoading(false));
  }, [status]);

  function handleSaveToggle(id: string, saved: boolean) {
    if (!saved) {
      setColleges((prev) => prev.filter((c) => c.id !== id));
      setSavedIds((prev) => prev.filter((i) => i !== id));
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-40" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3].map(i => <div key={i} className="h-64 bg-gray-200 rounded-2xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-5xl mb-4">🔐</p>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Sign in to view saved colleges</h1>
        <Link href="/login" className="bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-800 transition-colors">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Colleges</h1>
          <p className="text-gray-500 text-sm mt-1">{colleges.length} college{colleges.length !== 1 ? "s" : ""} saved</p>
        </div>
        <Link href="/" className="text-sm text-indigo-700 hover:underline">Browse more →</Link>
      </div>

      {colleges.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">💾</p>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No saved colleges yet</h2>
          <p className="text-gray-500 mb-6">Tap the ❤️ on any college card to save it here</p>
          <Link href="/" className="bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-800 transition-colors">Browse Colleges</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {colleges.map((college) => (
            <CollegeCard key={college.id} college={college} savedIds={savedIds} onSaveToggle={handleSaveToggle} />
          ))}
        </div>
      )}
    </div>
  );
}
