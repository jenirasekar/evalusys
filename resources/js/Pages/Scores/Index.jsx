import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";

export default function ScoresIndex({
    term,
    availableTerms = [],
    students = [],
    baseScores = [],
    deductions = [],
    deductionCategories = [],
}) {
    const { flash } = usePage().props;

    const baseForm = useForm({
        student_id: students[0]?.id ?? "",
        score: "",
    });

    const deductionForm = useForm({
        student_id: students[0]?.id ?? "",
        category_id: deductionCategories[0]?.id ?? "",
        deduction_points: 1,
        incident_date: "",
        reason: "",
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Base Scores &amp; Deductions ({term})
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
            <Head title="Base Scores & Deductions" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {flash?.success && (
                        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
                            {flash.success}
                        </div>
                    )}

                    <div className="bg-white p-4 rounded-lg shadow-sm border flex items-center gap-3">
                        <label className="text-sm font-medium text-gray-700">
                            Academic Term:
                        </label>
                        <select
                            value={term}
                            onChange={(e) =>
                                router.get(
                                    "/scores",
                                    { term: e.target.value },
                                    { preserveState: false },
                                )
                            }
                            className="rounded-md border-gray-300 text-sm"
                        >
                            {availableTerms.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Forms Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                            <h3 className="font-semibold text-gray-800">
                                Enter / Update Base Score
                            </h3>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    baseForm.post(
                                        `/scores/base?term=${encodeURIComponent(term)}`,
                                        {
                                            onSuccess: () =>
                                                baseForm.reset("score"),
                                        },
                                    );
                                }}
                                className="space-y-3"
                            >
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Student
                                    </label>
                                    <select
                                        value={baseForm.data.student_id}
                                        onChange={(e) =>
                                            baseForm.setData(
                                                "student_id",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-sm"
                                        required
                                    >
                                        {students.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.account_no} — {s.name} (
                                                {s.class_name})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Base Score (0–100)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        max="100"
                                        value={baseForm.data.score}
                                        onChange={(e) =>
                                            baseForm.setData(
                                                "score",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    {baseForm.errors.score && (
                                        <p className="text-xs text-red-600 mt-1">
                                            {baseForm.errors.score}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="submit"
                                    disabled={baseForm.processing}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium rounded-md"
                                >
                                    Save Base Score
                                </button>
                            </form>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                            <h3 className="font-semibold text-gray-800">
                                Record Disciplinary Deduction
                            </h3>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    deductionForm.post(
                                        `/scores/deductions?term=${encodeURIComponent(term)}`,
                                        {
                                            onSuccess: () =>
                                                deductionForm.reset(
                                                    "reason",
                                                    "incident_date",
                                                ),
                                        },
                                    );
                                }}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                            >
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Student
                                    </label>
                                    <select
                                        value={deductionForm.data.student_id}
                                        onChange={(e) =>
                                            deductionForm.setData(
                                                "student_id",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-sm"
                                        required
                                    >
                                        {students.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.account_no} — {s.name} (
                                                {s.class_name})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Category
                                    </label>
                                    <select
                                        value={deductionForm.data.category_id}
                                        onChange={(e) =>
                                            deductionForm.setData(
                                                "category_id",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-sm"
                                        required
                                    >
                                        {deductionCategories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Deduction Points
                                    </label>
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0.5"
                                        max="100"
                                        value={
                                            deductionForm.data.deduction_points
                                        }
                                        onChange={(e) =>
                                            deductionForm.setData(
                                                "deduction_points",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Incident Date (optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={deductionForm.data.incident_date}
                                        onChange={(e) =>
                                            deductionForm.setData(
                                                "incident_date",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-sm"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Reason
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Unexcused absence"
                                        value={deductionForm.data.reason}
                                        onChange={(e) =>
                                            deductionForm.setData(
                                                "reason",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <button
                                        type="submit"
                                        disabled={deductionForm.processing}
                                        className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-medium rounded-md"
                                    >
                                        Record Deduction
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Tables Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-sm border overflow-x-auto">
                            <h3 className="font-semibold text-gray-800 mb-3">
                                Recorded Base Scores
                            </h3>
                            <table className="min-w-full text-sm divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-3 py-2 text-left text-xs text-gray-600">
                                            Student
                                        </th>
                                        <th className="px-3 py-2 text-right text-xs text-gray-600">
                                            Base Score
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {baseScores.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={2}
                                                className="px-3 py-4 text-center text-gray-500"
                                            >
                                                No base scores yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        baseScores.map((b) => (
                                            <tr key={b.id}>
                                                <td className="px-3 py-2">
                                                    {b.student_name}{" "}
                                                    <span className="text-xs text-gray-500">
                                                        ({b.account_no})
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 text-right font-semibold">
                                                    {Number(b.score).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow-sm border overflow-x-auto">
                            <h3 className="font-semibold text-gray-800 mb-3">
                                Disciplinary Deductions
                            </h3>
                            <table className="min-w-full text-sm divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-3 py-2 text-left text-xs text-gray-600">
                                            Student
                                        </th>
                                        <th className="px-3 py-2 text-left text-xs text-gray-600">
                                            Reason
                                        </th>
                                        <th className="px-3 py-2 text-right text-xs text-gray-600">
                                            Pts
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {deductions.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={3}
                                                className="px-3 py-4 text-center text-gray-500"
                                            >
                                                No deductions recorded.
                                            </td>
                                        </tr>
                                    ) : (
                                        deductions.map((d) => (
                                            <tr key={d.id}>
                                                <td className="px-3 py-2">
                                                    {d.student_name}
                                                </td>
                                                <td className="px-3 py-2 text-xs text-gray-600">
                                                    {d.reason}
                                                </td>
                                                <td className="px-3 py-2 text-right font-semibold text-red-600">
                                                    -
                                                    {Number(
                                                        d.deduction_points,
                                                    ).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
