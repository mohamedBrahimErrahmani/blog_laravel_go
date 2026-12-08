import { Head, Link } from '@inertiajs/react';

import { IconArrowLeft } from '@/components/Icons';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="forum-ambient-bg flex min-h-screen items-center justify-center bg-zinc-50 px-6 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
            <Head title={`${error.status} · ${error.message}`} />
            <main className="w-full max-w-md rounded-3xl border border-zinc-200/80 bg-white p-10 text-center shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900">
                <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700 ring-1 ring-indigo-600/20 ring-inset dark:bg-indigo-950/60 dark:text-indigo-300">
                    HTTP {error.status}
                </span>
                <h1 className="mt-4 font-serif text-4xl tracking-tight text-zinc-900 dark:text-zinc-50">
                    {error.message}
                </h1>
                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    The page you requested could not be displayed.
                </p>
                <Link
                    href="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                    <IconArrowLeft className="size-4" />
                    <span>Back to discussions</span>
                </Link>
            </main>
        </div>
    );
}
