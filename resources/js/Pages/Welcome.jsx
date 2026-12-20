import { Head, Link } from '@inertiajs/react';

const FEATURES = [
    {
        title: 'Two-Tier Review Workflow',
        desc: 'Bonus applications pass through Class Representative verification before Advisor final approval, with return-for-revision feedback at either tier.',
    },
    {
        title: 'Automated Scoring & Ranking',
        desc: 'Base academic scores, approved bonus points, and disciplinary deductions recalculate automatically into class and major rankings.',
    },
    {
        title: 'Role-Based Data Isolation',
        desc: 'Dedicated dashboards keep Students, Class Reps, Advisors, and Administrators strictly scoped to their own data and assigned classes.',
    },
];

const ROLES = [
    { name: 'Student', detail: 'Submit proof, track review status, view itemized score breakdown' },
    { name: 'Class Representative', detail: 'First-tier review and proof verification for their own class' },
    { name: 'Advisor / Instructor', detail: 'Second-tier confirmation, base scores, deductions, and exports' },
    { name: 'Administrator', detail: 'Manage majors, classes, accounts, categories, and scoring rules' },
];

export default function Welcome({ auth }) {
    return (
        <>
            <Head title="Evalusys — Student Comprehensive Evaluation" />

            <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
                {/* Navbar */}
                <header className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-10">
                    <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                                E
                            </div>
                            <span className="font-semibold text-lg tracking-tight text-slate-900">
                                Evalusys
                            </span>
                        </div>

                        <nav className="flex items-center gap-3">
                            {auth?.user ? (
                                <Link
                                    href="/dashboard"
                                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition"
                                >
                                    Go to Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="px-4 py-2 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 text-sm font-medium transition"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero */}
                <main className="flex-1">
                    <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
                        <span className="inline-block px-3 py-1 mb-5 text-xs font-semibold uppercase tracking-wide rounded-full bg-indigo-100 text-indigo-700">
                            Academic Term 2026-2027-1
                        </span>
                        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 max-w-3xl mx-auto leading-tight">
                            Student Comprehensive Evaluation &amp; Conduct Credit Management
                        </h1>
                        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
                            Submit supporting proof, run transparent two-tier reviews, and keep
                            student evaluation scores and rankings accurate in real time.
                        </p>

                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Link
                                href={auth?.user ? '/dashboard' : '/login'}
                                className="px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
                            >
                                {auth?.user ? 'Open Dashboard' : 'Sign in to Evalusys'}
                            </Link>
                            <a
                                href="#features"
                                className="px-6 py-3 rounded-lg bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold border border-slate-200 transition"
                            >
                                How It Works
                            </a>
                        </div>
                    </section>

                    {/* Core Features */}
                    <section id="features" className="max-w-6xl mx-auto px-6 py-12">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {FEATURES.map((f) => (
                                <div
                                    key={f.title}
                                    className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm"
                                >
                                    <h2 className="text-base font-semibold text-slate-900">
                                        {f.title}
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                        {f.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Roles Overview */}
                    <section className="max-w-6xl mx-auto px-6 py-12">
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                            <h2 className="text-xl font-semibold text-slate-900">
                                Four-Role Architecture
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Every account sees only the workflows and class records authorized for its role.
                            </p>
                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {ROLES.map((role) => (
                                    <div
                                        key={role.name}
                                        className="rounded-lg bg-slate-50 border border-slate-200 p-4"
                                    >
                                        <p className="font-semibold text-sm text-indigo-700">
                                            {role.name}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                                            {role.detail}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-slate-200 bg-white mt-12">
                    <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>Evalusys · Comprehensive Evaluation Platform</span>
                        <span>Built with Laravel, Inertia.js, React, Tailwind CSS &amp; PostgreSQL</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
