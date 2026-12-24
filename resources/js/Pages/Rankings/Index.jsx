import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState, useRef } from "react";

export default function RankingsIndex({
    term,
    userRole,
    rankings = [],
    classes = [],
    majors = [],
    filters = {},
    availableTerms = [],
    filters = {},
}) {
    const { flash } = usePage().props;
    const canExportAll = userRole === "advisor" || userRole === "admin";
    const [searchText, setSearchText] = useState(filters.search ?? "");

    const searchTimer = useRef(null);

    const handleSearchChange = (value) => {
        setSearchText(value);
        clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(() => {
            applyFilter("search", value);
        }, 300);
    };

    const applyFilter = (key, value) => {
        router.get(
            "/rankings",
            { ...filters, [key]: value || undefined },
            { preserveState: true, replace: true },
        );
    };

    const exportUrl = `/rankings/export?${new URLSearchParams(
        Object.entries({ term, ...filters }).filter(([, v]) => v),
    ).toString()}`;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Evaluation Rankings ({term})
                    </h2>
                    <Link
                        href="/dashboard"
                        className="text-sm text-indigo-600 hover:underline"
                    >
                        ← Back to Dashboard
                    </Link>
                </div>
            }
        >
            <Head title="Rankings" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {flash?.success && (
                        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
                            {flash.success}
                        </div>
                    )}

                    {/* Filter & Action Bar */}
                    <div className="bg-white p-4 rounded-lg shadow-sm border flex flex-wrap items-center justify-between gap-3">
                        <input
                            type="text"
                            value={searchText}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Search student or account no..."
                            className="rounded-md border-gray-300 text-sm"
                        />

                        <select
                            value={filters.term ?? term}
                            onChange={(e) =>
                                applyFilter("term", e.target.value)
                            }
                            className="rounded-md border-gray-300 text-sm"
                        >
                            {availableTerms.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={filters.major_id ?? ""}
                                onChange={(e) =>
                                    applyFilter("major_id", e.target.value)
                                }
                                className="rounded-md border-gray-300 text-sm"
                            >
                                <option value="">All Majors</option>
                                {majors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.code} — {m.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={filters.class_id ?? ""}
                                onChange={(e) =>
                                    applyFilter("class_id", e.target.value)
                                }
                                className="rounded-md border-gray-300 text-sm"
                            >
                                <option value="">All Classes</option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {canExportAll && (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.post("/rankings/recalculate", {
                                            term,
                                        })
                                    }
                                    className="px-3 py-2 bg-slate-700 hover:bg-slate-800 text-white text-xs font-medium rounded-md"
                                >
                                    Recalculate All
                                </button>
                                <a
                                    href={`/rankings/export/student/${row.student_id}?term=${encodeURIComponent(term)}`}
                                    className="text-xs text-indigo-600 hover:underline font-medium"
                                >
                                    Excel
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Rankings Table */}
                    <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
                        <table className="min-w-full text-sm divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">
                                        Class Rank
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">
                                        Major Rank
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">
                                        Student
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">
                                        Class
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">
                                        Base
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">
                                        Bonus
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">
                                        Deduction
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">
                                        Final Score
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-600">
                                        Report
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {rankings.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-4 py-6 text-center text-gray-500"
                                        >
                                            No evaluation summaries yet. Click
                                            &quot;Recalculate All&quot; to
                                            generate rankings.
                                        </td>
                                    </tr>
                                ) : (
                                    rankings.map((row) => (
                                        <tr key={row.id}>
                                            <td className="px-4 py-3 font-bold text-indigo-700">
                                                #{row.class_rank ?? "—"}
                                            </td>
                                            <td className="px-4 py-3 text-gray-700">
                                                #{row.major_rank ?? "—"}
                                            </td>
                                            <td className="px-4 py-3 font-medium">
                                                {row.student_name}{" "}
                                                <span className="text-xs text-gray-500">
                                                    ({row.account_no})
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">
                                                {row.class_name}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {Number(row.base_score).toFixed(
                                                    2,
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right text-green-600">
                                                +
                                                {Number(
                                                    row.total_bonus,
                                                ).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-red-600">
                                                -
                                                {Number(
                                                    row.total_deduction,
                                                ).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-bold text-gray-900">
                                                {Number(
                                                    row.final_score,
                                                ).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {canExportAll && (
                                                    <a
                                                        href={`/rankings/export/student/${row.student_id}`}
                                                        className="text-xs text-indigo-600 hover:underline font-medium"
                                                    >
                                                        Excel
                                                    </a>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
