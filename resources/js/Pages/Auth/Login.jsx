import Checkbox from "@/Components/Checkbox";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import TextInput from "@/Components/TextInput";
import GuestLayout from "@/Layouts/GuestLayout";
import { Head, Link, useForm } from "@inertiajs/react";

const DEMO_ACCOUNTS = [
    {
        role: "Admin",
        email: "admin@evalusys.test",
        password: "password",
        style: "bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200",
    },
    {
        role: "Advisor",
        email: "advisor@evalusys.test",
        password: "password",
        style: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200",
    },
    {
        role: "Class Rep",
        email: "rep@evalusys.test",
        password: "password",
        style: "bg-green-100 text-green-700 hover:bg-green-200 border-green-200",
    },
    {
        role: "Student",
        email: "student@evalusys.test",
        password: "password",
        style: "bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200",
    },
];

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const fillDemo = (account) => {
        setData((prev) => ({
            ...prev,
            email: account.email,
            password: account.password,
        }));
    };

    const submit = (e) => {
        e.preventDefault();

        post(route("login"), {
            onFinish: () => reset("password"),
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            {status && (
                <div className="mb-4 text-sm font-medium text-green-600">
                    {status}
                </div>
            )}

            <div className="mb-4 pb-4 border-b border-gray-200">
                <p className="text-xs font-medium text-gray-500 mb-2">
                    Quick Demo Fill:
                </p>
                <div className="grid grid-cols-2 gap-2">
                    {DEMO_ACCOUNTS.map((account) => (
                        <button
                            key={account.role}
                            type="button"
                            onClick={() => fillDemo(account)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition ${account.style}`}
                        >
                            {account.role}
                        </button>
                    ))}
                </div>
            </div>

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData("email", e.target.value)}
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="current-password"
                        onChange={(e) => setData("password", e.target.value)}
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4 block">
                    <label className="flex items-center">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData("remember", e.target.checked)
                            }
                        />
                        <span className="ms-2 text-sm text-gray-600">
                            Remember me
                        </span>
                    </label>
                </div>

                <div className="mt-4 flex items-center justify-end">
                    {canResetPassword && (
                        <Link
                            href={route("password.request")}
                            className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            Forgot your password?
                        </Link>
                    )}

                    <PrimaryButton className="ms-4" disabled={processing}>
                        Log in
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
