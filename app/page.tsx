import { Suspense } from "react";
import { getColleges } from "@/services/college.service";
import CollegeCard from "@/components/college/CollegeCard";
import CollegeFilters from "@/components/college/CollegeFilters";
import SearchBar from "@/components/college/SearchBar";
import CompareBar from "@/components/college/CompareBar";
import Pagination from "@/components/college/Pagination";
import type { CollegeFilters as Filters, SortOption } from "@/types";

interface PageProps {
  searchParams: Promise<{ q?: string; state?: string; type?: string; feesMax?: string; sort?: string; page?: string }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const filters: Filters = {
    q: sp.q,
    state: sp.state,
    type: sp.type as Filters["type"],
    feesMax: sp.feesMax ? Number(sp.feesMax) : undefined,
    sort: (sp.sort as SortOption) || "rating",
    page: sp.page ? Number(sp.page) : 1,
  };

  const { colleges, total, totalPages, page } = await getColleges(filters);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Hero search */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          Find Your <span className="text-indigo-700">Perfect College</span>
        </h1>
        <p className="text-gray-500 text-lg mb-6">Search across 25+ top colleges in India</p>
        <Suspense>
          <div className="flex justify-center">
            <SearchBar />
          </div>
        </Suspense>
      </div>

      {/* Filters + count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Suspense>
          <CollegeFilters />
        </Suspense>
        <p className="text-sm text-gray-500 flex-shrink-0">
          {total} college{total !== 1 ? "s" : ""} found
        </p>
      </div>

      {/* Grid */}
      {colleges.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-xl font-semibold text-gray-700">No colleges found</p>
          <p className="text-gray-500 mt-2">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {colleges.map((college: import("@/types").College) => (
            <CollegeCard key={college.id} college={college as import("@/types").College} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Suspense>
          <Pagination page={page} totalPages={totalPages} />
        </Suspense>
      )}

      {/* Compare tray */}
      <CompareBar />
    </div>
  );
}
