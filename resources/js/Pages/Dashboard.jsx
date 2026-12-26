import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm, usePage, Link } from "@inertiajs/react";
import { useState, useRef, useEffect } from "react";

const STATUS_BADGE = {
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    returned: "bg-yellow-100 text-yellow-700",
    pending_first_tier: "bg-blue-100 text-blue-700",
    pending_second_tier: "bg-indigo-100 text-indigo-700",
};

const ROLE_BADGE = {
    admin: "bg-purple-100 text-purple-700",
    advisor: "bg-blue-100 text-blue-700",
    class_rep: "bg-green-100 text-green-700",
    student: "bg-gray-100 text-gray-700",
};

function ReviewCard({ app, userRole, categories = [] }) {
    const [comment, setComment] = useState("");
    const [approvedPoints, setApprovedPoints] = useState(app.requested_points);
    const [submitting, setSubmitting] = useState(false);

    const submitDecision = (decision) => {
        const url =
            userRole === "class_rep"
                ? `/applications/${app.id}/first-tier`
                : `/applications/${app.id}/second-tier`;

        const payload =
            userRole === "advisor"
                ? { decision, comment, approved_points: approvedPoints }
                : { decision, comment };

        setSubmitting(true);

        router.post(url, payload, {
            preserveScroll: true,
            onFinish: () => setSubmitting(false),
        });
    };

    return (
        <div className="border rounded-lg p-4 space-y-3 bg-white">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <p className="font-semibold text-gray-900">{app.title}</p>
                    <p className="text-xs text-gray-500">
                        {app.student?.name} ({app.student?.account_no}) ·{" "}
                        {app.category?.name ?? "—"} · Requested:{" "}
                        <strong>{app.requested_points} pts</strong>
                    </p>

                    {app.description && (
                        <p className="text-sm text-gray-700 mt-1">
                            {app.description}
                        </p>
                    )}

                    {app.first_tier_comment && (
                        <p className="text-xs text-indigo-700 mt-1">
                            Class Rep note: {app.first_tier_comment}
                        </p>
                    )}
                </div>

                <div className="text-right">
                    <span
                        className={`px-2 py-1 text-xs rounded-full font-medium ${
                            STATUS_BADGE[app.status] ??
                            "bg-gray-100 text-gray-700"
                        }`}
                    >
                        {app.status.replaceAll("_", " ")}
                    </span>

                    {app.attachments?.map((file) => (
                        <a
                            key={file.id}
                            href={`/storage/${file.file_path}`}
                            target="_blank"
                            rel="noreferrer"
                            className="block text-xs text-indigo-600 hover:underline mt-1"
                        >
                            View Proof: {file.original_name}
                        </a>
                    ))}
                </div>
            </div>

            {((userRole === "class_rep" &&
                app.status === "pending_first_tier") ||
                (userRole === "advisor" &&
                    app.status === "pending_second_tier")) && (
                <div className="flex flex-wrap items-end gap-3 pt-2 border-t">
                    {userRole === "advisor" && (
                        <div>
                            <label className="block text-xs text-gray-600 mb-1">
                                Approved Points
                            </label>
                            <input
                                type="number"
                                step="0.5"
                                min="0"
                                max="50"
                                value={approvedPoints}
                                onChange={(e) =>
                                    setApprovedPoints(e.target.value)
                                }
                                className="w-28 rounded-md border-gray-300 text-sm"
                            />
                        </div>
                    )}

                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs text-gray-600 mb-1">
                            Review Comment
                        </label>
                        <input
                            type="text"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Reason or feedback..."
                            className="w-full rounded-md border-gray-300 text-sm"
                        />
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => submitDecision("approve")}
                            className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-medium rounded-md"
                        >
                            Approve
                        </button>

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => submitDecision("return")}
                            className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white text-xs font-medium rounded-md"
                        >
                            Return
                        </button>

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => submitDecision("reject")}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-medium rounded-md"
                        >
                            Reject
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function ResubmitForm({ app, categories, rules, onCancel }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        category_id: app.category_id ?? categories[0]?.id ?? "",
        rule_id: app.rule_id ?? "",
        title: app.title ?? "",
        description: app.description ?? "",
        requested_points: app.requested_points ?? 2,
        attachment: null,
    });

    const selectedCategory = categories.find(
        (category) => String(category.id) === String(data.category_id),
    );

    const exceedsCategoryCap =
        selectedCategory?.max_points !== null &&
        selectedCategory?.max_points !== undefined &&
        Number(data.requested_points) > Number(selectedCategory.max_points);

    const handleResubmit = (e) => {
        e.preventDefault();

        post(`/applications/${app.id}/resubmit`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => onCancel(),
        });
    };

    return (
        <form
            onSubmit={handleResubmit}
            className="bg-yellow-50/70 border border-yellow-200 rounded-lg p-4 space-y-3"
        >
            <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-yellow-900">
                    Edit &amp; Resubmit: {app.title}
                </p>

                <button
                    type="button"
                    onClick={onCancel}
                    className="text-xs text-gray-600 hover:text-gray-900"
                >
                    Cancel
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Category
                    </label>

                    <select
                        value={data.category_id}
                        onChange={(e) => setData("category_id", e.target.value)}
                        className="w-full rounded-md border-gray-300 text-sm"
                        required
                    >
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Scoring Rule (optional)
                    </label>

                    <select
                        value={data.rule_id}
                        onChange={(e) => setData("rule_id", e.target.value)}
                        className="w-full rounded-md border-gray-300 text-sm"
                    >
                        <option value="">— Custom / None —</option>
                        {rules.map((rule) => (
                            <option key={rule.id} value={rule.id}>
                                {rule.title} (Default: {rule.default_points}{" "}
                                pts)
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Title
                    </label>

                    <input
                        type="text"
                        value={data.title}
                        onChange={(e) => setData("title", e.target.value)}
                        className="w-full rounded-md border-gray-300 text-sm"
                        required
                    />

                    {errors.title && (
                        <p className="text-xs text-red-600 mt-1">
                            {errors.title}
                        </p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Requested Points
                    </label>

                    <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="50"
                        value={data.requested_points}
                        onChange={(e) =>
                            setData("requested_points", e.target.value)
                        }
                        className="w-full rounded-md border-gray-300 text-sm"
                        required
                    />
                    {selectedCategory?.max_points != null && (
                        <p className="text-xs text-gray-500 mt-1">
                            Maximum allowed points:{" "}
                            <strong>
                                {Number(selectedCategory.max_points).toFixed(2)}
                            </strong>
                        </p>
                    )}

                    {exceedsCategoryCap && (
                        <p className="text-xs text-red-600 mt-1">
                            Requested points exceed the category limit! Maximum:{" "}
                            {Number(selectedCategory.max_points).toFixed(2)}{" "}
                            points.
                        </p>
                    )}
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Description
                    </label>

                    <textarea
                        rows={2}
                        value={data.description}
                        onChange={(e) => setData("description", e.target.value)}
                        className="w-full rounded-md border-gray-300 text-sm"
                    />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                        Add Updated Attachment (optional, max 5MB)
                    </label>

                    <input
                        type="file"
                        onChange={(e) =>
                            setData("attachment", e.target.files[0] ?? null)
                        }
                        className="block w-full text-sm text-gray-600"
                    />
                </div>
            </div>

            <div className="flex gap-2">
                <button
                    type="submit"
                    disabled={processing || exceedsCategoryCap}
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium rounded-md"
                >
                    {processing ? "Resubmitting..." : "Resubmit for Review"}
                </button>
            </div>
        </form>
    );
}

export default function Dashboard({
    userRole,
    term,
    categories = [],
    rules = [],
    myApplications = [],
    reviewQueue = [],
    summary = null,
    availableTerms = [],
    filters = {},
    bonusBreakdown = [],
}) {
    const [searchText, setSearchText] = useState(filters.search ?? "");

    const [filterValues, setFilterValues] = useState({
        term: filters.term ?? term ?? "all",
        search: filters.search ?? "",
        status: filters.status ?? "",
        category_id: filters.category_id ?? "",
    });

    const searchTimer = useRef(null);
    const [editingApp, setEditingApp] = useState(null);

    const { flash } = usePage().props;

    // Keep filter state synchronized with the latest server response.
    useEffect(() => {
        setFilterValues({
            term: filters.term ?? term ?? "all",
            search: filters.search ?? "",
            status: filters.status ?? "",
            category_id: filters.category_id ?? "",
        });

        setSearchText(filters.search ?? "");
    }, [filters, term]);

    useEffect(() => {
        return () => clearTimeout(searchTimer.current);
    }, []);

    const updateFilter = (next) => {
        clearTimeout(searchTimer.current);

        const updatedFilters = {
            ...filterValues,
            ...next,
        };

        setFilterValues(updatedFilters);

        if (next.search !== undefined) {
            setSearchText(next.search);
        }

        router.get("/dashboard", updatedFilters, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearchChange = (value) => {
        setSearchText(value);

        clearTimeout(searchTimer.current);

        searchTimer.current = setTimeout(() => {
            updateFilter({ search: value });
        }, 400);
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        category_id: categories[0]?.id ?? "",
        rule_id: "",
        title: "",
        description: "",
        requested_points: 2,
        attachment: null,
        academic_term: term === "all" ? (availableTerms[0] ?? "") : term,
    });

    const selectedCategory = categories.find(
        (category) => String(category.id) === String(data.category_id),
    );

    const exceedsCategoryCap =
        selectedCategory?.max_points !== null &&
        selectedCategory?.max_points !== undefined &&
        Number(data.requested_points) > Number(selectedCategory.max_points);

    const handleSubmit = (e) => {
        e.preventDefault();

        post("/applications", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset("title", "description", "attachment"),
        });
    };

    const handleReset = () => {
        clearTimeout(searchTimer.current);

        const resetFilters = {
            term: "all",
            search: "",
            status: "",
            category_id: "",
        };

        setSearchText("");
        setFilterValues(resetFilters);

        router.get("/dashboard", resetFilters, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const queueTitle =
        userRole === "class_rep"
            ? "First-Tier Review Queue (My Class)"
            : userRole === "advisor"
              ? "Second-Tier Review Queue (Assigned Classes)"
              : "All Applications (Admin Overview)";

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Comprehensive Evaluation Dashboard
                    </h2>

                    <div className="flex flex-wrap items-center gap-2">
                        {userRole === "admin" && (
                            <Link
                                href="/admin"
                                className="px-3 py-1 text-xs font-semibold rounded-md bg-slate-800 hover:bg-slate-900 text-white"
                            >
                                Admin Console
                            </Link>
                        )}

                        {(userRole === "advisor" || userRole === "admin") && (
                            <Link
                                href="/scores"
                                className="px-3 py-1 text-xs font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white"
                            >
                                Base Scores &amp; Deductions
                            </Link>
                        )}

                        <Link
                            href="/rankings"
                            className="px-3 py-1 text-xs font-semibold rounded-md bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                            Rankings
                        </Link>

                        <span
                            className={`px-3 py-1 text-xs font-semibold uppercase rounded-full ${
                                ROLE_BADGE[userRole] ??
                                "bg-gray-100 text-gray-700"
                            }`}
                        >
                            {userRole.replaceAll("_", " ")}
                        </span>

                        <span className="text-xs text-gray-500">{term}</span>
                    </div>
                </div>
            }
        >
            <Head title="Dashboard" />

            {/* FILTERS */}
            <div className="bg-white p-4 rounded-lg shadow-sm border flex flex-wrap items-center gap-2">
                <input
                    type="text"
                    value={searchText}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            clearTimeout(searchTimer.current);
                            updateFilter({ search: searchText });
                        }
                    }}
                    placeholder="Search title, student, or account no..."
                    className="flex-1 min-w-[200px] rounded-md border-gray-300 text-sm"
                />

                <select
                    value={filterValues.term}
                    onChange={(e) => updateFilter({ term: e.target.value })}
                    className="rounded-md border-gray-300 text-sm"
                >
                    <option value="all">All Terms</option>
                    {availableTerms.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>

                <select
                    value={filterValues.category_id}
                    onChange={(e) =>
                        updateFilter({ category_id: e.target.value })
                    }
                    className="rounded-md border-gray-300 text-sm"
                >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                            {cat.name}
                        </option>
                    ))}
                </select>

                <select
                    value={filterValues.status}
                    onChange={(e) => updateFilter({ status: e.target.value })}
                    className="rounded-md border-gray-300 text-sm"
                >
                    <option value="all">All / Default Status</option>
                    <option value="pending_first_tier">
                        Pending First Tier
                    </option>
                    <option value="pending_second_tier">
                        Pending Second Tier
                    </option>
                    <option value="returned">Returned</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>

                <button
                    type="button"
                    onClick={() => updateFilter({ search: searchText })}
                    className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md"
                >
                    Search
                </button>

                <button
                    type="button"
                    onClick={handleReset}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-md"
                >
                    Reset
                </button>
            </div>

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
                            {flash.success}
                        </div>
                    )}

                    {/* STUDENT & CLASS REP */}
                    {(userRole === "student" || userRole === "class_rep") && (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <p className="text-xs text-gray-500">
                                        Base Score
                                    </p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {Number(
                                            summary?.base_score ?? 0,
                                        ).toFixed(2)}
                                    </p>
                                </div>

                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <p className="text-xs text-gray-500">
                                        Approved Bonus
                                    </p>
                                    <p className="text-2xl font-bold text-green-600">
                                        +
                                        {Number(
                                            summary?.total_bonus ?? 0,
                                        ).toFixed(2)}
                                    </p>
                                </div>

                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <p className="text-xs text-gray-500">
                                        Deductions
                                    </p>
                                    <p className="text-2xl font-bold text-red-600">
                                        -
                                        {Number(
                                            summary?.total_deduction ?? 0,
                                        ).toFixed(2)}
                                    </p>
                                </div>

                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <p className="text-xs text-gray-500">
                                        Final Score
                                    </p>
                                    <p className="text-2xl font-bold text-indigo-600">
                                        {Number(
                                            summary?.final_score ?? 0,
                                        ).toFixed(2)}
                                    </p>
                                </div>

                                <div className="bg-white p-4 rounded-lg shadow-sm border">
                                    <p className="text-xs text-gray-500">
                                        Class Rank
                                    </p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        #{summary?.class_rank ?? "—"}
                                    </p>
                                </div>
                            </div>

                            {/* BONUS POINTS BREAKDOWN */}
                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <div className="mb-4">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        Bonus Points Breakdown
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Your approved bonus points after
                                        applying category caps.
                                    </p>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-3 text-left font-medium text-gray-600">
                                                    Category
                                                </th>
                                                <th className="px-4 py-3 text-right font-medium text-gray-600">
                                                    Raw Points
                                                </th>
                                                <th className="px-4 py-3 text-right font-medium text-gray-600">
                                                    Category Cap
                                                </th>
                                                <th className="px-4 py-3 text-right font-medium text-gray-600">
                                                    Counted Points
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-200">
                                            {bonusBreakdown.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="px-4 py-5 text-center text-gray-500"
                                                    >
                                                        No approved bonus points
                                                        for this term.
                                                    </td>
                                                </tr>
                                            ) : (
                                                bonusBreakdown.map(
                                                    (category) => (
                                                        <tr
                                                            key={
                                                                category.category_id
                                                            }
                                                        >
                                                            <td className="px-4 py-3 font-medium text-gray-800">
                                                                {
                                                                    category.category_name
                                                                }
                                                            </td>

                                                            <td className="px-4 py-3 text-right text-gray-700">
                                                                {Number(
                                                                    category.raw_points,
                                                                ).toFixed(2)}
                                                            </td>

                                                            <td className="px-4 py-3 text-right text-gray-700">
                                                                {category.max_points !==
                                                                null
                                                                    ? Number(
                                                                          category.max_points,
                                                                      ).toFixed(
                                                                          2,
                                                                      )
                                                                    : "No cap"}
                                                            </td>

                                                            <td className="px-4 py-3 text-right font-semibold text-green-600">
                                                                {Number(
                                                                    category.counted_points,
                                                                ).toFixed(2)}
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            )}
                                        </tbody>

                                        {bonusBreakdown.length > 0 && (
                                            <tfoot className="bg-gray-50 font-semibold">
                                                <tr>
                                                    <td className="px-4 py-3 text-gray-800">
                                                        Total
                                                    </td>

                                                    <td className="px-4 py-3 text-right">
                                                        {bonusBreakdown
                                                            .reduce(
                                                                (
                                                                    sum,
                                                                    category,
                                                                ) =>
                                                                    sum +
                                                                    Number(
                                                                        category.raw_points,
                                                                    ),
                                                                0,
                                                            )
                                                            .toFixed(2)}
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-gray-500">
                                                        —
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-green-700">
                                                        {bonusBreakdown
                                                            .reduce(
                                                                (
                                                                    sum,
                                                                    category,
                                                                ) =>
                                                                    sum +
                                                                    Number(
                                                                        category.counted_points,
                                                                    ),
                                                                0,
                                                            )
                                                            .toFixed(2)}
                                                    </td>
                                                </tr>
                                            </tfoot>
                                        )}
                                    </table>
                                </div>
                            </div>

                            {/* SUBMIT APPLICATION */}
                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                    Submit Bonus Application
                                </h3>

                                <form
                                    onSubmit={handleSubmit}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                                >
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Category
                                        </label>

                                        <select
                                            value={data.category_id}
                                            onChange={(e) =>
                                                setData(
                                                    "category_id",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                                            required
                                        >
                                            {categories.map((cat) => (
                                                <option
                                                    key={cat.id}
                                                    value={cat.id}
                                                >
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>

                                        {errors.category_id && (
                                            <p className="text-xs text-red-600 mt-1">
                                                {errors.category_id}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Scoring Rule (optional)
                                        </label>

                                        <select
                                            value={data.rule_id}
                                            onChange={(e) =>
                                                setData(
                                                    "rule_id",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                                        >
                                            <option value="">
                                                — Custom / None —
                                            </option>
                                            {rules.map((rule) => (
                                                <option
                                                    key={rule.id}
                                                    value={rule.id}
                                                >
                                                    {rule.title} (Default:{" "}
                                                    {rule.default_points} pts)
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Title
                                        </label>

                                        <input
                                            type="text"
                                            value={data.title}
                                            onChange={(e) =>
                                                setData("title", e.target.value)
                                            }
                                            placeholder="e.g. 1st Place Hackathon"
                                            className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                                            required
                                        />

                                        {errors.title && (
                                            <p className="text-xs text-red-600 mt-1">
                                                {errors.title}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Requested Points
                                        </label>

                                        <input
                                            type="number"
                                            step="0.5"
                                            min="0.5"
                                            max="50"
                                            value={data.requested_points}
                                            onChange={(e) =>
                                                setData(
                                                    "requested_points",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                                            required
                                        />

                                        {selectedCategory?.max_points !=
                                            null && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Maximum allowed points for this
                                                category:{" "}
                                                <strong>
                                                    {Number(
                                                        selectedCategory.max_points,
                                                    ).toFixed(2)}
                                                </strong>
                                            </p>
                                        )}

                                        {exceedsCategoryCap && (
                                            <div className="mt-2 p-3 rounded-md bg-red-50 border border-red-200">
                                                <p className="text-sm font-medium text-red-700">
                                                    Requested points exceed the
                                                    category limit!
                                                </p>
                                                <p className="text-xs text-red-600 mt-1">
                                                    You can request up to{" "}
                                                    {Number(
                                                        selectedCategory.max_points,
                                                    ).toFixed(2)}{" "}
                                                    points for this category.
                                                </p>
                                            </div>
                                        )}

                                        {errors.requested_points && (
                                            <p className="text-xs text-red-600 mt-1">
                                                {errors.requested_points}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Description
                                        </label>

                                        <textarea
                                            rows={2}
                                            value={data.description}
                                            onChange={(e) =>
                                                setData(
                                                    "description",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Briefly describe your achievement..."
                                            className="w-full rounded-md border-gray-300 shadow-sm text-sm"
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Supporting Attachment (max 5MB)
                                        </label>

                                        <input
                                            type="file"
                                            onChange={(e) =>
                                                setData(
                                                    "attachment",
                                                    e.target.files[0] ?? null,
                                                )
                                            }
                                            className="block w-full text-sm text-gray-600"
                                        />

                                        {errors.attachment && (
                                            <p className="text-xs text-red-600 mt-1">
                                                {errors.attachment}
                                            </p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <button
                                            type="submit"
                                            disabled={
                                                processing || exceedsCategoryCap
                                            }
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-md"
                                        >
                                            {processing
                                                ? "Submitting..."
                                                : "Submit Application"}
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* MY APPLICATIONS */}
                            <div className="bg-white p-6 rounded-lg shadow-sm border">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                    My Applications
                                </h3>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-2 text-left font-medium text-gray-600">
                                                    Title
                                                </th>
                                                <th className="px-4 py-2 text-left font-medium text-gray-600">
                                                    Category
                                                </th>
                                                <th className="px-4 py-2 text-left font-medium text-gray-600">
                                                    Points (Req / App)
                                                </th>
                                                <th className="px-4 py-2 text-left font-medium text-gray-600">
                                                    Status
                                                </th>
                                                <th className="px-4 py-2 text-left font-medium text-gray-600">
                                                    Review History
                                                </th>
                                                <th className="px-4 py-2 text-left font-medium text-gray-600">
                                                    Proof
                                                </th>
                                                <th className="px-4 py-2 text-left font-medium text-gray-600">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-200">
                                            {myApplications.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={7}
                                                        className="px-4 py-4 text-center text-gray-500"
                                                    >
                                                        No applications
                                                        submitted yet.
                                                    </td>
                                                </tr>
                                            ) : (
                                                myApplications.map((app) => (
                                                    <tr key={app.id}>
                                                        <td className="px-4 py-3 font-medium text-gray-900">
                                                            {app.title}
                                                        </td>

                                                        <td className="px-4 py-3 text-gray-600">
                                                            {app.category
                                                                ?.name ?? "—"}
                                                        </td>

                                                        <td className="px-4 py-3 text-gray-700">
                                                            {
                                                                app.requested_points
                                                            }{" "}
                                                            /{" "}
                                                            {app.approved_points ??
                                                                "—"}
                                                        </td>

                                                        <td className="px-4 py-3">
                                                            <span
                                                                className={`px-2 py-1 text-xs rounded-full font-medium ${
                                                                    STATUS_BADGE[
                                                                        app
                                                                            .status
                                                                    ] ??
                                                                    "bg-gray-100 text-gray-700"
                                                                }`}
                                                            >
                                                                {app.status.replaceAll(
                                                                    "_",
                                                                    " ",
                                                                )}
                                                            </span>
                                                        </td>

                                                        <td className="px-4 py-3 min-w-[260px]">
                                                            {app.reviews
                                                                ?.length > 0 ? (
                                                                <div className="space-y-4">
                                                                    {app.reviews.map(
                                                                        (
                                                                            review,
                                                                        ) => (
                                                                            <div
                                                                                key={
                                                                                    review.id
                                                                                }
                                                                                className="relative pl-4 border-l-2 border-indigo-200"
                                                                            >
                                                                                <div className="absolute w-2.5 h-2.5 bg-indigo-500 rounded-full -left-[6px] top-1" />

                                                                                <p className="text-xs font-semibold text-gray-800">
                                                                                    {review
                                                                                        .reviewer
                                                                                        ?.name ??
                                                                                        "Unknown reviewer"}
                                                                                </p>

                                                                                <p className="text-xs text-gray-500 capitalize">
                                                                                    {review.reviewer_role.replaceAll(
                                                                                        "_",
                                                                                        " ",
                                                                                    )}
                                                                                    {
                                                                                        " · "
                                                                                    }
                                                                                    {
                                                                                        review.decision
                                                                                    }
                                                                                </p>

                                                                                {review.comment && (
                                                                                    <p className="text-xs text-gray-600 mt-1">
                                                                                        {
                                                                                            review.comment
                                                                                        }
                                                                                    </p>
                                                                                )}

                                                                                <p className="text-[11px] text-gray-400 mt-1">
                                                                                    {new Date(
                                                                                        review.reviewed_at,
                                                                                    ).toLocaleString()}
                                                                                </p>
                                                                            </div>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-xs text-gray-400">
                                                                    No reviews
                                                                    yet.
                                                                </span>
                                                            )}
                                                        </td>

                                                        <td className="px-4 py-3">
                                                            {app.attachments?.map(
                                                                (file) => (
                                                                    <a
                                                                        key={
                                                                            file.id
                                                                        }
                                                                        href={`/storage/${file.file_path}`}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="text-indigo-600 hover:underline text-xs block"
                                                                    >
                                                                        {
                                                                            file.original_name
                                                                        }
                                                                    </a>
                                                                ),
                                                            )}
                                                        </td>

                                                        <td className="px-4 py-3">
                                                            {app.status ===
                                                                "returned" && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setEditingApp(
                                                                            app,
                                                                        )
                                                                    }
                                                                    className="px-2.5 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-medium rounded-md"
                                                                >
                                                                    Edit &amp;
                                                                    Resubmit
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {editingApp && (
                                    <div className="mt-4">
                                        <ResubmitForm
                                            app={editingApp}
                                            categories={categories}
                                            rules={rules}
                                            onCancel={() => setEditingApp(null)}
                                        />
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {/* REVIEW QUEUE */}
                    {(userRole === "class_rep" ||
                        userRole === "advisor" ||
                        userRole === "admin") && (
                        <div className="bg-white p-6 rounded-lg shadow-sm border">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                {queueTitle}
                            </h3>

                            <div className="space-y-4">
                                {reviewQueue.length === 0 ? (
                                    <p className="text-sm text-gray-500">
                                        No applications found for these filters.
                                    </p>
                                ) : (
                                    reviewQueue.map((app) => (
                                        <ReviewCard
                                            key={app.id}
                                            app={app}
                                            userRole={userRole}
                                            categories={categories}
                                        />
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
