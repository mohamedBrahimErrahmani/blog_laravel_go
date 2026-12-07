import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { CategoryBadge } from '@/components/CategoryBadge';
import { Pagination } from '@/components/Pagination';
import { ForumLayout } from '@/layouts/ForumLayout';
import type { Category, Paginator, Thread } from '@/types/forum';

interface Props {
    threads: Paginator<Thread>;
    categories: Category[];
    filters: {
        category: string;
        q: string;
        sort: string;
    };
}

const SORT_OPTIONS = [
    { key: 'latest', label: 'Latest Activity' },
    { key: 'newest', label: 'Newest' },
    { key: 'unanswered', label: 'Unanswered' },
];

export default function Index({ threads, categories, filters }: Props) {
    const [search, setSearch] = useState(filters.q ?? '');

    function visitWith(next: Partial<Props['filters']>) {
        const params: Record<string, string> = {};
        const category = next.category !== undefined ? next.category : filters.category;
        const q = next.q !== undefined ? next.q : filters.q;
        const sort = next.sort !== undefined ? next.sort : filters.sort;

        if (category) params.category = category;
        if (q) params.q = q;
        if (sort && sort !== 'latest') params.sort = sort;

        router.get('/', params, { preserveState: true, replace: true });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        visitWith({ q: search.trim() });
    }

    return (
        <ForumLayout>
            <Head title="Discussions" />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <aside className="lg:col-span-3">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <h2 className="px-2 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                            Categories
                        </h2>
                        <nav className="mt-2 space-y-1">
                            <button
                                type="button"
                                onClick={() => visitWith({ category: '' })}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                                    !filters.category
                                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                        : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                }`}
                            >
                                <span>All Discussions</span>
                            </button>

                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => visitWith({ category: cat.slug })}
                                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                                        filters.category === cat.slug
                                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                            : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                    }`}
                                >
                                    <span className="truncate">{cat.name}</span>
                                    <span className="ml-2 text-xs text-zinc-400 dark:text-zinc-500">
                                        {cat.threads_count ?? 0}
                                    </span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </aside>

                <section className="lg:col-span-9">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
                            {SORT_OPTIONS.map((opt) => (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => visitWith({ sort: opt.key })}
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                        filters.sort === opt.key
                                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSearch} className="flex items-center gap-2">
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search threads..."
                                className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:w-64 dark:border-zinc-800 dark:bg-zinc-900"
                            />
                            <button
                                type="submit"
                                className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {threads.data.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
                            <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">No threads found.</p>
                            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                                Try adjusting your filters or start a new discussion.
                            </p>
                            <Link
                                href="/threads/create"
                                className="mt-4 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                            >
                                Start a Thread
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                            {threads.data.map((thread) => (
                                <article
                                    key={thread.id}
                                    className="flex items-start justify-between gap-4 p-5 transition hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {thread.category && <CategoryBadge category={thread.category} />}
                                            {thread.is_pinned && (
                                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-600/20 ring-inset dark:bg-amber-950/60 dark:text-amber-300">
                                                    Pinned
                                                </span>
                                            )}
                                            {thread.is_locked && (
                                                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-500/20 ring-inset dark:bg-zinc-800 dark:text-zinc-400">
                                                    Locked
                                                </span>
                                            )}
                                            {thread.solution_reply_id && (
                                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 ring-inset dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    Solved
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="mt-2 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                                            <Link
                                                href={`/threads/${thread.id}`}
                                                className="hover:text-indigo-600 dark:hover:text-indigo-400"
                                            >
                                                {thread.title}
                                            </Link>
                                        </h3>

                                        <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                                            {thread.body}
                                        </p>

                                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                                            <span>By {thread.user?.name ?? 'Unknown'}</span>
                                            <span>{new Date(thread.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                        <div className="flex flex-col items-center rounded-lg border border-zinc-200 px-2.5 py-1.5 dark:border-zinc-800">
                                            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                {thread.votes_count ?? 0}
                                            </span>
                                            <span>votes</span>
                                        </div>
                                        <div className="flex flex-col items-center rounded-lg border border-zinc-200 px-2.5 py-1.5 dark:border-zinc-800">
                                            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                {thread.replies_count ?? 0}
                                            </span>
                                            <span>replies</span>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    <Pagination links={threads.links} />
                </section>
            </div>
        </ForumLayout>
    );
}
