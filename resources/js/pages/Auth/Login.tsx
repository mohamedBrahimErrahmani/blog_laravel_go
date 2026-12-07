import { Form, Head, Link } from '@inertiajs/react';

import { ForumLayout } from '@/layouts/ForumLayout';

export default function Login() {
    return (
        <ForumLayout>
            <Head title="Log in" />

            <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Sign in to participate in discussions and post replies.
                </p>

                <Form action="/login" method="post" className="mt-6 space-y-4">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                >
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                >
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                {errors.password && (
                                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.password}</p>
                                )}
                            </div>

                            <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    value="1"
                                    className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-700"
                                />
                                Remember me
                            </label>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-50"
                            >
                                {processing ? 'Signing in...' : 'Log in'}
                            </button>
                        </>
                    )}
                </Form>

                <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                    New here?{' '}
                    <Link
                        href="/register"
                        className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </ForumLayout>
    );
}
