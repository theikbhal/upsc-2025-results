"use client";

import { useState, useMemo } from "react";
import data from "./upsc_data.json";

type Candidate = {
  sno: number;
  roll_no: string;
  name: string;
  comm: string;
  pwbd: string;
  w_total: number;
  pt_marks: number;
  f_total: number;
};

type SortKey = keyof Candidate;
type SortDir = "asc" | "desc";

const columns: { key: SortKey; label: string }[] = [
  { key: "sno", label: "S.No." },
  { key: "roll_no", label: "Roll No" },
  { key: "name", label: "Name" },
  { key: "comm", label: "Category" },
  { key: "pwbd", label: "PwBD" },
  { key: "w_total", label: "Written Total" },
  { key: "pt_marks", label: "PT Marks" },
  { key: "f_total", label: "Final Total" },
];

const ROWS_PER_PAGE = 50;

export default function Home() {
  const allData = data as Candidate[];
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState<SortKey>("sno");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(1);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const handleFilter = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const filtered = useMemo(() => {
    let result = allData;

    for (const [key, val] of Object.entries(filters)) {
      if (!val) continue;
      result = result.filter((r) => {
        if (key === "w_total_min") return r.w_total >= Number(val);
        if (key === "w_total_max") return r.w_total <= Number(val);
        if (key === "f_total_min") return r.f_total >= Number(val);
        if (key === "f_total_max") return r.f_total <= Number(val);
        if (key === "pt_marks_min") return r.pt_marks >= Number(val);
        if (key === "pt_marks_max") return r.pt_marks <= Number(val);
        const cell = String(r[key as SortKey]).toLowerCase();
        return cell.includes(val.toLowerCase());
      });
    }

    result.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortDir === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

    return result;
  }, [allData, filters, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  const sortIcon = (key: SortKey) => {
    if (sortKey !== key) return " ↕";
    return sortDir === "asc" ? " ↑" : " ↓";
  };

  const categories = useMemo(() => {
    const cats = new Set(allData.map((r) => r.comm).filter(Boolean));
    return Array.from(cats).sort();
  }, [allData]);

  const pwbdValues = useMemo(() => {
    const vals = new Set(allData.map((r) => r.pwbd).filter(Boolean));
    return Array.from(vals).sort();
  }, [allData]);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          UPSC Civil Services 2025
        </h1>
        <p className="text-gray-600 mb-6">
          List of Recommended Candidates — {allData.length} total
        </p>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Search name..."
              value={filters.name || ""}
              onChange={(e) => handleFilter("name", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Search roll no..."
              value={filters.roll_no || ""}
              onChange={(e) => handleFilter("roll_no", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filters.comm || ""}
              onChange={(e) => handleFilter("comm", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={filters.pwbd || ""}
              onChange={(e) => handleFilter("pwbd", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All PwBD</option>
              {pwbdValues.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mt-3">
            <input
              type="number"
              placeholder="Min Written"
              value={filters.w_total_min || ""}
              onChange={(e) => handleFilter("w_total_min", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Max Written"
              value={filters.w_total_max || ""}
              onChange={(e) => handleFilter("w_total_max", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Min PT"
              value={filters.pt_marks_min || ""}
              onChange={(e) => handleFilter("pt_marks_min", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Max PT"
              value={filters.pt_marks_max || ""}
              onChange={(e) => handleFilter("pt_marks_max", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Min Final"
              value={filters.f_total_min || ""}
              onChange={(e) => handleFilter("f_total_min", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Max Final"
              value={filters.f_total_max || ""}
              onChange={(e) => handleFilter("f_total_max", e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Results info */}
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-gray-600">
            Showing {paginated.length} of {filtered.length} results
          </p>
          <button
            onClick={() => {
              setFilters({});
              setSortKey("sno");
              setSortDir("asc");
              setPage(1);
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Clear all filters
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-200">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left font-semibold text-gray-700 cursor-pointer hover:bg-gray-200 select-none whitespace-nowrap"
                  >
                    {col.label}
                    <span className="text-gray-400">{sortIcon(col.key)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((row) => (
                <tr
                  key={row.sno}
                  className="border-b border-gray-100 hover:bg-blue-50"
                >
                  <td className="px-4 py-3 text-gray-500">{row.sno}</td>
                  <td className="px-4 py-3 font-mono text-gray-700">
                    {row.roll_no}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {row.name}
                  </td>
                  <td className="px-4 py-3">
                    {row.comm ? (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          row.comm === "SC"
                            ? "bg-blue-100 text-blue-800"
                            : row.comm === "ST"
                              ? "bg-green-100 text-green-800"
                              : row.comm === "OBC"
                                ? "bg-purple-100 text-purple-800"
                                : row.comm === "EWS"
                                  ? "bg-orange-100 text-orange-800"
                                  : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {row.comm}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        General
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {row.pwbd ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {row.pwbd}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {row.w_total}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {row.pt_marks}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-gray-900">
                    {row.f_total}
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No results found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              First
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Prev
            </button>
            <span className="px-4 py-1.5 text-sm text-gray-600">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Next
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Last
            </button>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-8">
          Data source: UPSC Civil Services (Main) Examination 2025 — Official
          recommended candidates list
        </p>
      </div>
    </main>
  );
}
