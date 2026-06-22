import { notFound } from "next/navigation";
import { getCollegeBySlug } from "@/services/college.service";
import { formatFees, formatPackage } from "@/lib/utils";

interface Props { params: Promise<{ slug: string }> }

const LEVEL_LABEL: Record<string, string> = { UG: "Undergraduate", PG: "Postgraduate", PHD: "Doctorate", DIPLOMA: "Diploma" };

export default async function CollegeDetailPage({ params }: Props) {
  const { slug } = await params;
  const college = await getCollegeBySlug(slug);
  if (!college) notFound();

  const recruiters = college.placement?.topRecruiters
    ? (JSON.parse(college.placement.topRecruiters) as string[])
    : [];

  const ugCourses = college.courses.filter((c: { level: string }) => c.level === "UG");
  const pgCourses = college.courses.filter((c: { level: string }) => c.level === "PG");
  const otherCourses = college.courses.filter((c: { level: string }) => c.level !== "UG" && c.level !== "PG");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header card */}
      <div className="bg-gradient-to-br from-indigo-700 to-blue-600 rounded-3xl p-8 text-white mb-8">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">{college.type}</span>
              {college.naacGrade && <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">NAAC {college.naacGrade}</span>}
              {college.nirfRank && <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">NIRF #{college.nirfRank}</span>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{college.name}</h1>
            <p className="text-blue-200 mt-2 flex items-center gap-2 text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
              {college.location}
              {college.established && ` · Est. ${college.established}`}
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-center bg-white/15 rounded-2xl px-5 py-4 text-center flex-shrink-0">
            <span className="text-4xl font-bold">{college.rating.toFixed(1)}</span>
            <div className="flex gap-0.5 my-1">
              {[1,2,3,4,5].map((s) => (
                <svg key={s} className={`w-4 h-4 ${s <= Math.round(college.rating) ? "fill-amber-300" : "fill-white/30"}`} viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
              ))}
            </div>
            <span className="text-xs text-blue-200">{college.totalRatings.toLocaleString()} reviews</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/20">
          {[
            { label: "Fees/year", value: formatFees(college.feesMin) },
            { label: "Max fees", value: formatFees(college.feesMax) },
            { label: "Avg package", value: college.placement ? formatPackage(college.placement.avgPackage) : "—" },
            { label: "Placement %", value: college.placement ? `${college.placement.placementRate}%` : "—" },
          ].map(({ label, value }: { label: string; value: string }) => (
            <div key={label} className="text-center">
              <p className="text-xl font-bold">{value}</p>
              <p className="text-xs text-blue-200 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Overview */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Overview</h2>
            <p className="text-gray-600 leading-relaxed">{college.overview}</p>
          </section>

          {/* Courses */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Courses Offered</h2>
            {[{ label: "Undergraduate (UG)", courses: ugCourses }, { label: "Postgraduate (PG)", courses: pgCourses }, { label: "Others", courses: otherCourses }]
              .filter(({ courses }: { label: string; courses: { id: string; name: string; duration: number; fees: number; seats: number | null; level: string }[] }) => courses.length > 0)
              .map(({ label, courses }) => (
                <div key={label} className="mb-5 last:mb-0">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">{label}</h3>
                  <div className="space-y-2">
                    {courses.map((c: { id: string; name: string; duration: number; fees: number; seats: number | null }) => (
                      <div key={c.id} className="flex items-center justify-between py-2.5 px-4 bg-gray-50 rounded-xl hover:bg-indigo-50 transition-colors">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{c.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{c.duration} years{c.seats ? ` · ${c.seats} seats` : ""}</p>
                        </div>
                        <span className="text-sm font-semibold text-indigo-700">{formatFees(c.fees)}/yr</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </section>
        </div>

        <div className="space-y-6">
          {/* Placements */}
          {college.placement && (
            <section className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Placements {college.placement.year}</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Avg Package</span>
                  <span className="text-sm font-bold text-green-700">{formatPackage(college.placement.avgPackage)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Highest Package</span>
                  <span className="text-sm font-bold text-green-700">{formatPackage(college.placement.highestPackage)}</span>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm text-gray-600">Placement Rate</span>
                    <span className="text-sm font-bold text-gray-900">{college.placement.placementRate}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${college.placement.placementRate}%` }} />
                  </div>
                </div>
              </div>
              {recruiters.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Top Recruiters</p>
                  <div className="flex flex-wrap gap-1.5">
                    {recruiters.map((r) => (
                      <span key={r} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-medium">{r}</span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Quick info */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Info</h2>
            <div className="space-y-3">
              {[
                { label: "Type", value: college.type },
                { label: "State", value: college.state },
                { label: "Established", value: college.established ? String(college.established) : "—" },
                { label: "NAAC Grade", value: college.naacGrade || "—" },
                { label: "NIRF Rank", value: college.nirfRank ? `#${college.nirfRank}` : "—" },
                { label: "Total Courses", value: String(college.courses.length) },
              ].map(({ label, value }: { label: string; value: string }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
