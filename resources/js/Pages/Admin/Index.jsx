import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import { useState } from "react";

const TABS = [
    { id: "org", label: "Organization" },
    { id: "users", label: "Users & Assignments" },
    { id: "rules", label: "Categories & Rules" },
];

export default function AdminIndex({
    majors = [],
    classes = [],
    users = [],
    advisorAssignments = [],
    categories = [],
    rules = [],
}) {
    const { flash } = usePage().props;
    const [tab, setTab] = useState("org");

    const majorForm = useForm({ code: "", name: "" });
    const classForm = useForm({
        major_id: majors[0]?.id ?? "",
        name: "",
        grade_year: 2026,
    });
    const userForm = useForm({
        account_no: "",
        name: "",
        email: "",
        password: "password",
        role: "student",
        class_id: classes[0]?.id ?? "",
    });
    const assignForm = useForm({
        advisor_id: users.find((u) => u.role === "advisor")?.id ?? "",
        class_id: classes[0]?.id ?? "",
    });
    const catForm = useForm({
        name: "",
        type: "bonus",
        weight: 100,
        max_points: "",
    });
    const ruleForm = useForm({
        category_id: categories[0]?.id ?? "",
        title: "",
        default_points: 2,
        max_points: 10,
        description: "",
    });

    const advisors = users.filter((u) => u.role === "advisor");

    const [editing, setEditing] = useState({ type: null, id: null, data: {} });

    const startEdit = (type, item) =>
        setEditing({ type, id: item.id, data: { ...item } });
    const cancelEdit = () => setEditing({ type: null, id: null, data: {} });
    const saveEdit = (url) => {
        router.put(url, editing.data, {
            preserveScroll: true,
            onSuccess: () => cancelEdit(),
        });
    };
    const confirmDelete = (url, label) => {
        if (confirm(`Delete "${label}"?`)) {
            router.delete(url, { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Admin Management Console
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
            <Head title="Admin Console" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {flash?.success && (
                        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
                            {flash.success}
                        </div>
                    )}

                    {flash?.error && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                            {flash.error}
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="flex gap-2 border-b border-gray-200">
                        {TABS.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setTab(t.id)}
                                className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
                                    tab === t.id
                                        ? "border-indigo-600 text-indigo-600"
                                        : "border-transparent text-gray-600 hover:text-gray-900"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* TAB 1: ORGANIZATION */}
                    {tab === "org" && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                                <h3 className="font-semibold text-gray-800">
                                    Majors
                                </h3>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        majorForm.post("/admin/majors", {
                                            onSuccess: () => majorForm.reset(),
                                        });
                                    }}
                                    className="flex gap-2"
                                >
                                    <input
                                        type="text"
                                        placeholder="Code (e.g. SE)"
                                        value={majorForm.data.code}
                                        onChange={(e) =>
                                            majorForm.setData(
                                                "code",
                                                e.target.value,
                                            )
                                        }
                                        className="w-28 rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="Major name"
                                        value={majorForm.data.name}
                                        onChange={(e) =>
                                            majorForm.setData(
                                                "name",
                                                e.target.value,
                                            )
                                        }
                                        className="flex-1 rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        disabled={majorForm.processing}
                                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md"
                                    >
                                        Add
                                    </button>
                                </form>
                                <table className="min-w-full text-sm divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Code
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Name
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {majors.map((m) =>
                                            editing.type === "major" &&
                                            editing.id === m.id ? (
                                                <tr
                                                    key={m.id}
                                                    className="bg-indigo-50/40"
                                                >
                                                    <td className="px-2 py-2">
                                                        <input
                                                            className="w-24 rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .code
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        code: e
                                                                            .target
                                                                            .value,
                                                                    },
                                                                })
                                                            }
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2">
                                                        <input
                                                            className="w-full rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .name
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        name: e
                                                                            .target
                                                                            .value,
                                                                    },
                                                                })
                                                            }
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                saveEdit(
                                                                    `/admin/majors/${m.id}`,
                                                                )
                                                            }
                                                            className="text-xs text-green-700 font-medium"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={cancelEdit}
                                                            className="text-xs text-gray-500"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </td>
                                                </tr>
                                            ) : (
                                                <tr key={m.id}>
                                                    <td className="px-3 py-2 font-medium">
                                                        {m.code}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {m.name}
                                                    </td>
                                                    <td className="px-3 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                startEdit(
                                                                    "major",
                                                                    m,
                                                                )
                                                            }
                                                            className="text-xs text-indigo-600 hover:underline"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                confirmDelete(
                                                                    `/admin/majors/${m.id}`,
                                                                    m.name,
                                                                )
                                                            }
                                                            className="text-xs text-red-600 hover:underline"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                                <h3 className="font-semibold text-gray-800">
                                    Classes
                                </h3>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        classForm.post("/admin/classes", {
                                            onSuccess: () =>
                                                classForm.reset("name"),
                                        });
                                    }}
                                    className="grid grid-cols-1 sm:grid-cols-4 gap-2"
                                >
                                    <select
                                        value={classForm.data.major_id}
                                        onChange={(e) =>
                                            classForm.setData(
                                                "major_id",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-md border-gray-300 text-sm"
                                        required
                                    >
                                        {majors.map((m) => (
                                            <option key={m.id} value={m.id}>
                                                {m.code}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="Class (e.g. CS-2026-B)"
                                        value={classForm.data.name}
                                        onChange={(e) =>
                                            classForm.setData(
                                                "name",
                                                e.target.value,
                                            )
                                        }
                                        className="sm:col-span-2 rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        value={classForm.data.grade_year}
                                        onChange={(e) =>
                                            classForm.setData(
                                                "grade_year",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        disabled={classForm.processing}
                                        className="sm:col-span-4 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md"
                                    >
                                        Add Class
                                    </button>
                                </form>
                                <table className="min-w-full text-sm divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Class
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Major
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Year
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {classes.map((c) =>
                                            editing.type === "class" &&
                                            editing.id === c.id ? (
                                                <tr
                                                    key={c.id}
                                                    className="bg-indigo-50/40"
                                                >
                                                    <td className="px-2 py-2">
                                                        <input
                                                            className="w-full rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .name
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        name: e
                                                                            .target
                                                                            .value,
                                                                    },
                                                                })
                                                            }
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2">
                                                        <select
                                                            className="w-full rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .major_id
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        major_id:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    },
                                                                })
                                                            }
                                                        >
                                                            {majors.map((m) => (
                                                                <option
                                                                    key={m.id}
                                                                    value={m.id}
                                                                >
                                                                    {m.code} —{" "}
                                                                    {m.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className="px-2 py-2">
                                                        <input
                                                            type="number"
                                                            className="w-20 rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .grade_year
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        grade_year:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    },
                                                                })
                                                            }
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                saveEdit(
                                                                    `/admin/classes/${c.id}`,
                                                                )
                                                            }
                                                            className="text-xs text-green-700 font-medium"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={cancelEdit}
                                                            className="text-xs text-gray-500"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </td>
                                                </tr>
                                            ) : (
                                                <tr key={c.id}>
                                                    <td className="px-3 py-2 font-medium">
                                                        {c.name}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {c.major_name}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {c.grade_year}
                                                    </td>
                                                    <td className="px-3 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                startEdit(
                                                                    "class",
                                                                    c,
                                                                )
                                                            }
                                                            className="text-xs text-indigo-600 hover:underline"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                confirmDelete(
                                                                    `/admin/classes/${c.id}`,
                                                                    c.name,
                                                                )
                                                            }
                                                            className="text-xs text-red-600 hover:underline"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: USERS & ADVISOR ASSIGNMENTS */}
                    {tab === "users" && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                                    <h3 className="font-semibold text-gray-800">
                                        Create User Account
                                    </h3>
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            userForm.post("/admin/users", {
                                                onSuccess: () =>
                                                    userForm.reset(
                                                        "account_no",
                                                        "name",
                                                        "email",
                                                    ),
                                            });
                                        }}
                                        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                                    >
                                        <input
                                            type="text"
                                            placeholder="Account No / Student ID"
                                            value={
                                                userForm.data.account_no ?? ""
                                            }
                                            onChange={(e) =>
                                                userForm.setData(
                                                    "account_no",
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full rounded-md text-sm ${
                                                userForm.errors.account_no
                                                    ? "border-red-500"
                                                    : "border-gray-300"
                                            }`}
                                        />
                                        {userForm.errors.account_no && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {userForm.errors.account_no}
                                            </p>
                                        )}
                                        <input
                                            type="text"
                                            placeholder="Full Name"
                                            value={userForm.data.name}
                                            onChange={(e) =>
                                                userForm.setData(
                                                    "name",
                                                    e.target.value,
                                                )
                                            }
                                            className="rounded-md border-gray-300 text-sm"
                                            required
                                        />
                                        <input
                                            type="email"
                                            placeholder="Email"
                                            value={userForm.data.email ?? ""}
                                            onChange={(e) =>
                                                userForm.setData(
                                                    "email",
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full rounded-md text-sm ${
                                                userForm.errors.email
                                                    ? "border-red-500"
                                                    : "border-gray-300"
                                            }`}
                                        />
                                        {userForm.errors.email && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {userForm.errors.email}
                                            </p>
                                        )}
                                        <input
                                            type="text"
                                            placeholder="Initial password"
                                            value={userForm.data.password}
                                            onChange={(e) =>
                                                userForm.setData(
                                                    "password",
                                                    e.target.value,
                                                )
                                            }
                                            className="rounded-md border-gray-300 text-sm"
                                            required
                                        />
                                        <select
                                            value={userForm.data.role}
                                            onChange={(e) =>
                                                userForm.setData(
                                                    "role",
                                                    e.target.value,
                                                )
                                            }
                                            className="rounded-md border-gray-300 text-sm"
                                        >
                                            <option value="student">
                                                Student
                                            </option>
                                            <option value="class_rep">
                                                Class Representative
                                            </option>
                                            <option value="advisor">
                                                Advisor / Instructor
                                            </option>
                                            <option value="admin">
                                                Administrator
                                            </option>
                                        </select>
                                        {(userForm.data.role === "student" ||
                                            userForm.data.role ===
                                                "class_rep") && (
                                            <select
                                                value={userForm.data.class_id}
                                                onChange={(e) =>
                                                    userForm.setData(
                                                        "class_id",
                                                        e.target.value,
                                                    )
                                                }
                                                className="rounded-md border-gray-300 text-sm"
                                            >
                                                <option value="">
                                                    — No Class —
                                                </option>
                                                {classes.map((c) => (
                                                    <option
                                                        key={c.id}
                                                        value={c.id}
                                                    >
                                                        {c.name}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={userForm.processing}
                                            className="sm:col-span-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md"
                                        >
                                            Create User
                                        </button>
                                    </form>
                                </div>

                                <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                                    <h3 className="font-semibold text-gray-800">
                                        Assign Advisor to Class
                                    </h3>
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            assignForm.post(
                                                "/admin/advisor-classes",
                                            );
                                        }}
                                        className="flex flex-wrap gap-2"
                                    >
                                        <select
                                            value={assignForm.data.advisor_id}
                                            onChange={(e) =>
                                                assignForm.setData(
                                                    "advisor_id",
                                                    e.target.value,
                                                )
                                            }
                                            className="flex-1 rounded-md border-gray-300 text-sm"
                                            required
                                        >
                                            {advisors.map((a) => (
                                                <option key={a.id} value={a.id}>
                                                    {a.name}
                                                </option>
                                            ))}
                                        </select>
                                        <select
                                            value={assignForm.data.class_id}
                                            onChange={(e) =>
                                                assignForm.setData(
                                                    "class_id",
                                                    e.target.value,
                                                )
                                            }
                                            className="flex-1 rounded-md border-gray-300 text-sm"
                                            required
                                        >
                                            {classes.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="submit"
                                            disabled={assignForm.processing}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md"
                                        >
                                            Assign
                                        </button>
                                    </form>
                                    <div className="space-y-2 pt-2">
                                        {advisorAssignments.map((row) => (
                                            <div
                                                key={row.id}
                                                className="flex items-center justify-between text-sm bg-gray-50 px-3 py-2 rounded"
                                            >
                                                <span>
                                                    <strong>
                                                        {row.advisor_name}
                                                    </strong>{" "}
                                                    → {row.class_name}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.delete(
                                                            `/admin/advisor-classes/${row.id}`,
                                                        )
                                                    }
                                                    className="text-xs text-red-600 hover:underline"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm border overflow-x-auto">
                                <h3 className="font-semibold text-gray-800 mb-3">
                                    All Accounts
                                </h3>
                                <table className="min-w-full text-sm divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Account No
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Name
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Email
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Role
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Class
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {users.map((u) => (
                                            <tr key={u.id}>
                                                <td className="px-3 py-2 font-mono text-xs">
                                                    {u.account_no}
                                                </td>
                                                <td className="px-3 py-2 font-medium">
                                                    {u.name}
                                                </td>
                                                <td className="px-3 py-2 text-gray-600">
                                                    {u.email}
                                                </td>
                                                <td className="px-3 py-2 uppercase text-xs">
                                                    {u.role.replace("_", " ")}
                                                </td>
                                                <td className="px-3 py-2">
                                                    {u.class_name ?? "—"}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.post(
                                                                `/admin/users/${u.id}/toggle`,
                                                            )
                                                        }
                                                        className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                                                            u.is_active
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-gray-200 text-gray-600"
                                                        }`}
                                                    >
                                                        {u.is_active
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB 3: CATEGORIES & SCORING RULES */}
                    {tab === "rules" && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                                <h3 className="font-semibold text-gray-800">
                                    Evaluation Categories
                                </h3>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        catForm.post("/admin/categories", {
                                            onSuccess: () =>
                                                catForm.reset(
                                                    "name",
                                                    "max_points",
                                                ),
                                        });
                                    }}
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                                >
                                    <input
                                        type="text"
                                        placeholder="Category Name"
                                        value={catForm.data.name}
                                        onChange={(e) =>
                                            catForm.setData(
                                                "name",
                                                e.target.value,
                                            )
                                        }
                                        className="sm:col-span-2 rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <select
                                        value={catForm.data.type}
                                        onChange={(e) =>
                                            catForm.setData(
                                                "type",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-md border-gray-300 text-sm"
                                    >
                                        <option value="bonus">Bonus</option>
                                        <option value="base">Base</option>
                                        <option value="deduction">
                                            Deduction
                                        </option>
                                    </select>
                                    <input
                                        type="number"
                                        step="0.5"
                                        placeholder="Weight %"
                                        value={catForm.data.weight}
                                        onChange={(e) =>
                                            catForm.setData(
                                                "weight",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        step="0.5"
                                        placeholder="Max Points (optional)"
                                        value={catForm.data.max_points}
                                        onChange={(e) =>
                                            catForm.setData(
                                                "max_points",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-md border-gray-300 text-sm"
                                    />
                                    <button
                                        type="submit"
                                        disabled={catForm.processing}
                                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md"
                                    >
                                        Add Category
                                    </button>
                                </form>
                                <table className="min-w-full text-sm divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Name
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Type
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Weight / Category Cap
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {categories.map((c) =>
                                            editing.type === "category" &&
                                            editing.id === c.id ? (
                                                <tr
                                                    key={c.id}
                                                    className="bg-indigo-50/40"
                                                >
                                                    <td className="px-2 py-2">
                                                        <input
                                                            className="w-full rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .name
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        name: e
                                                                            .target
                                                                            .value,
                                                                    },
                                                                })
                                                            }
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2">
                                                        <select
                                                            className="rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .type
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        type: e
                                                                            .target
                                                                            .value,
                                                                    },
                                                                })
                                                            }
                                                        >
                                                            <option value="bonus">
                                                                Bonus
                                                            </option>
                                                            <option value="base">
                                                                Base
                                                            </option>
                                                            <option value="deduction">
                                                                Deduction
                                                            </option>
                                                        </select>
                                                    </td>
                                                    <td className="px-2 py-2">
                                                        <div className="flex gap-1">
                                                            <input
                                                                type="number"
                                                                step="0.5"
                                                                className="w-16 rounded border-gray-300 text-xs"
                                                                value={
                                                                    editing.data
                                                                        .weight
                                                                }
                                                                onChange={(e) =>
                                                                    setEditing({
                                                                        ...editing,
                                                                        data: {
                                                                            ...editing.data,
                                                                            weight: e
                                                                                .target
                                                                                .value,
                                                                        },
                                                                    })
                                                                }
                                                                placeholder="Wt %"
                                                            />
                                                            <input
                                                                type="number"
                                                                step="0.5"
                                                                className="w-16 rounded border-gray-300 text-xs"
                                                                value={
                                                                    editing.data
                                                                        .max_points ??
                                                                    ""
                                                                }
                                                                onChange={(e) =>
                                                                    setEditing({
                                                                        ...editing,
                                                                        data: {
                                                                            ...editing.data,
                                                                            max_points:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    })
                                                                }
                                                                placeholder="Max"
                                                            />
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                saveEdit(
                                                                    `/admin/categories/${c.id}`,
                                                                )
                                                            }
                                                            className="text-xs text-green-700 font-medium"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={cancelEdit}
                                                            className="text-xs text-gray-500"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </td>
                                                </tr>
                                            ) : (
                                                <tr key={c.id}>
                                                    <td className="px-3 py-2 font-medium">
                                                        {c.name}
                                                    </td>
                                                    <td className="px-3 py-2 uppercase text-xs">
                                                        {c.type}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs">
                                                        {c.weight}% /{" "}
                                                        {c.max_points ??
                                                            "No cap"}{" "}
                                                        {c.max_points ?? "∞"}
                                                    </td>
                                                    <td className="px-3 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                startEdit(
                                                                    "category",
                                                                    c,
                                                                )
                                                            }
                                                            className="text-xs text-indigo-600 hover:underline"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                confirmDelete(
                                                                    `/admin/categories/${c.id}`,
                                                                    c.name,
                                                                )
                                                            }
                                                            className="text-xs text-red-600 hover:underline"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                                <h3 className="font-semibold text-gray-800">
                                    Scoring Rules
                                </h3>
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        ruleForm.post("/admin/rules", {
                                            onSuccess: () =>
                                                ruleForm.reset(
                                                    "title",
                                                    "description",
                                                ),
                                        });
                                    }}
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                                >
                                    <select
                                        value={ruleForm.data.category_id}
                                        onChange={(e) =>
                                            ruleForm.setData(
                                                "category_id",
                                                e.target.value,
                                            )
                                        }
                                        className="sm:col-span-2 rounded-md border-gray-300 text-sm"
                                        required
                                    >
                                        {categories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="Rule Title"
                                        value={ruleForm.data.title}
                                        onChange={(e) =>
                                            ruleForm.setData(
                                                "title",
                                                e.target.value,
                                            )
                                        }
                                        className="sm:col-span-2 rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        step="0.5"
                                        placeholder="Default Points"
                                        value={ruleForm.data.default_points}
                                        onChange={(e) =>
                                            ruleForm.setData(
                                                "default_points",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-md border-gray-300 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        step="0.5"
                                        placeholder="Max Points"
                                        value={ruleForm.data.max_points}
                                        onChange={(e) =>
                                            ruleForm.setData(
                                                "max_points",
                                                e.target.value,
                                            )
                                        }
                                        className="rounded-md border-gray-300 text-sm"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Short description (optional)"
                                        value={ruleForm.data.description}
                                        onChange={(e) =>
                                            ruleForm.setData(
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        className="sm:col-span-2 rounded-md border-gray-300 text-sm"
                                    />
                                    <button
                                        type="submit"
                                        disabled={ruleForm.processing}
                                        className="sm:col-span-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md"
                                    >
                                        Add Rule
                                    </button>
                                </form>
                                <table className="min-w-full text-sm divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Rule
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Category
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs text-gray-600">
                                                Pts
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {rules.map((r) =>
                                            editing.type === "rule" &&
                                            editing.id === r.id ? (
                                                <tr
                                                    key={r.id}
                                                    className="bg-indigo-50/40"
                                                >
                                                    <td className="px-2 py-2 space-y-1">
                                                        <input
                                                            className="w-full rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .title
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        title: e
                                                                            .target
                                                                            .value,
                                                                    },
                                                                })
                                                            }
                                                            placeholder="Rule title"
                                                        />
                                                        <input
                                                            className="w-full rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .description ??
                                                                ""
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        description:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    },
                                                                })
                                                            }
                                                            placeholder="Description (optional)"
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2">
                                                        <select
                                                            className="w-full rounded border-gray-300 text-xs"
                                                            value={
                                                                editing.data
                                                                    .category_id
                                                            }
                                                            onChange={(e) =>
                                                                setEditing({
                                                                    ...editing,
                                                                    data: {
                                                                        ...editing.data,
                                                                        category_id:
                                                                            e
                                                                                .target
                                                                                .value,
                                                                    },
                                                                })
                                                            }
                                                        >
                                                            {categories.map(
                                                                (c) => (
                                                                    <option
                                                                        key={
                                                                            c.id
                                                                        }
                                                                        value={
                                                                            c.id
                                                                        }
                                                                    >
                                                                        {c.name}
                                                                    </option>
                                                                ),
                                                            )}
                                                        </select>
                                                    </td>
                                                    <td className="px-2 py-2">
                                                        <div className="flex gap-1">
                                                            <input
                                                                type="number"
                                                                step="0.5"
                                                                className="w-16 rounded border-gray-300 text-xs"
                                                                value={
                                                                    editing.data
                                                                        .default_points
                                                                }
                                                                onChange={(e) =>
                                                                    setEditing({
                                                                        ...editing,
                                                                        data: {
                                                                            ...editing.data,
                                                                            default_points:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    })
                                                                }
                                                                placeholder="Def"
                                                            />
                                                            <input
                                                                type="number"
                                                                step="0.5"
                                                                className="w-16 rounded border-gray-300 text-xs"
                                                                value={
                                                                    editing.data
                                                                        .max_points ??
                                                                    ""
                                                                }
                                                                onChange={(e) =>
                                                                    setEditing({
                                                                        ...editing,
                                                                        data: {
                                                                            ...editing.data,
                                                                            max_points:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    })
                                                                }
                                                                placeholder="Max"
                                                            />
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                saveEdit(
                                                                    `/admin/rules/${r.id}`,
                                                                )
                                                            }
                                                            className="text-xs text-green-700 font-medium"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={cancelEdit}
                                                            className="text-xs text-gray-500"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </td>
                                                </tr>
                                            ) : (
                                                <tr key={r.id}>
                                                    <td className="px-3 py-2 font-medium">
                                                        {r.title}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs">
                                                        {r.category_name}
                                                    </td>
                                                    <td className="px-3 py-2 text-xs">
                                                        {r.default_points} /{" "}
                                                        {r.max_points ?? "∞"}
                                                    </td>
                                                    <td className="px-3 py-2 text-right whitespace-nowrap space-x-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                startEdit(
                                                                    "rule",
                                                                    r,
                                                                )
                                                            }
                                                            className="text-xs text-indigo-600 hover:underline"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                confirmDelete(
                                                                    `/admin/rules/${r.id}`,
                                                                    r.title,
                                                                )
                                                            }
                                                            className="text-xs text-red-600 hover:underline"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
